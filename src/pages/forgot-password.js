import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import { IoArrowBack } from "react-icons/io5";
import { Api } from "@/services/service";
import {
  StepIndicator,
  EmailStep,
  OtpStep,
  ResetPasswordStep,
} from "@/components/auth/ForgotPasswordSteps";

export default function ForgotPassword(props) {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [token, setToken] = useState("");

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const otpRefs = useRef([]);
  // Seconds until "Resend OTP" works again; starts when a code is sent and restarts on every resend
  const [cooldown, setCooldown] = useState(0);

  // The cooldown ends at a clock time, so a background or paused tab can't make the countdown drift
  const [resendAt, setResendAt] = useState(0);
  useEffect(() => {
    const tick = () => setCooldown(Math.max(Math.ceil((resendAt - Date.now()) / 1000), 0));
    tick();
    const id = setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, [resendAt]);

  const [passwords, setPasswords] = useState({ newPassword: "", confirmPassword: "" });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validateEmail = (val = email) => {
    if (!val.trim()) return "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return "Enter a valid email address";
    return "";
  };

  const validateOtp = () => {
    if (otp.join("").length < 4) return "Please enter the complete 4-digit OTP";
    return "";
  };

  const validatePasswords = (data = passwords) => {
    const errs = {};
    if (!data.newPassword) errs.newPassword = "Password is required";
    else if (data.newPassword.length < 8) errs.newPassword = "Must be at least 8 characters";
    else if (!/[A-Z]/.test(data.newPassword)) errs.newPassword = "Must contain an uppercase letter";
    else if (!/[0-9]/.test(data.newPassword) && !/[^A-Za-z0-9]/.test(data.newPassword))
      errs.newPassword = "Must contain a number or special symbol";
    if (!data.confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (data.newPassword !== data.confirmPassword) errs.confirmPassword = "Passwords do not match";
    return errs;
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    if (value && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0)
      otpRefs.current[index - 1]?.focus();
    if (e.key === "Enter") handleVerifyOtp();
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
    if (pasted) {
      const arr = pasted.split("");
      setOtp([...arr, ...Array(4 - arr.length).fill("")]);
      otpRefs.current[Math.min(arr.length, 3)]?.focus();
    }
    e.preventDefault();
  };

  const handleSendOtp = () => {
    setSubmitted(true);
    const err = validateEmail();
    setEmailError(err);
    if (err) return;

    props.loader(true);
    Api("post", "auth/send-otp", { email }, router).then(
      (res) => {
        props.loader(false);
        if (res?.status) {
          props.toaster({ type: "success", message: "OTP sent to your email!" });
          setResendAt(Date.now() + 30000);
          setToken(res?.data?.token || res?.token);
          setOtp(["", "", "", ""]);
          setOtpError("");
          setSubmitted(false);
          setStep(2);
          setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } else {
          props.toaster({ type: "error", message: res?.message || "Failed to send OTP." });
        }
      },
      (err) => {
        props.loader(false);
        props.toaster({ type: "error", message: err?.message || "Something went wrong." });
      }
    );
  };

  const handleResendOtp = () => {
    if (cooldown > 0) return;
    props.loader(true);
    Api("post", "auth/resend-otp", { email }, router).then(
      (res) => {
        props.loader(false);
        if (res?.status) {
          props.toaster({ type: "success", message: "OTP resent!" });
          setResendAt(Date.now() + 30000);
          setToken(res?.data?.token || res?.token);
          setOtp(["", "", "", ""]);
          setOtpError("");
          setSubmitted(false);
          setTimeout(() => otpRefs.current[0]?.focus(), 100);
        } else {
          props.toaster({ type: "error", message: res?.message || "Failed to resend OTP." });
        }
      },
      (err) => {
        props.loader(false);
        props.toaster({ type: "error", message: err?.message || "Something went wrong." });
      }
    );
  };

  const handleVerifyOtp = () => {
    setSubmitted(true);
    const err = validateOtp();
    setOtpError(err);
    if (err) return;

    props.loader(true);
    Api("post", "auth/verify-otp", { token, otp: otp.join("") }, router).then(
      (res) => {
        props.loader(false);
        if (res?.status) {
          props.toaster({ type: "success", message: "OTP verified!" });
          if (res?.data?.token) {
            setToken(res.data.token);
          }
          setSubmitted(false);
          setStep(3);
        } else {
          props.toaster({ type: "error", message: res?.message || "Invalid OTP." });
        }
      },
      (err) => {
        props.loader(false);
        props.toaster({ type: "error", message: err?.message || "Something went wrong." });
      }
    );
  };

  const handleResetPassword = () => {
    setSubmitted(true);
    const errs = validatePasswords();
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    props.loader(true);
    Api("post", "auth/change-password", { token, password: passwords.newPassword }, router).then(
      (res) => {
        props.loader(false);
        if (res?.status) {
          props.toaster({ type: "success", message: "Password reset successfully!" });
          router.push("/login");
        } else {
          props.toaster({ type: "error", message: res?.message || "Failed to reset password." });
        }
      },
      (err) => {
        props.loader(false);
        props.toaster({ type: "error", message: err?.message || "Something went wrong." });
      }
    );
  };

  const stepTitles = ["Forgot Password", "Verify OTP", "New Password"];
  const stepDesc = [
    "Enter your email and we'll send you a reset OTP.",
    `We've sent a 4-digit OTP to ${email}.`,
    "Create a strong new password for your account.",
  ];

  return (
    <div className="min-h-screen bg-[#F4F4F4] flex flex-col">
      <div className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Brand */}
        <div className="flex items-center justify-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/jr-logo.png" alt="JR Security Cameras" className="h-20 object-contain" />
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">

          {/* Back */}
          <button
            onClick={() => (step === 1 ? router.push("/login") : setStep((s) => s - 1))}
            className="flex items-center gap-1.5 text-xs text-[#FBB701] font-semibold mb-6 hover:underline"
          >
            <IoArrowBack size={13} />
            {step === 1 ? "Back to Login" : "Back"}
          </button>

          <StepIndicator step={step} />

          <h1 className="text-xl font-bold text-gray-900 mb-1">{stepTitles[step - 1]}</h1>
          <p className="text-sm text-gray-500 mb-6">{stepDesc[step - 1]}</p>

          {step === 1 && (
            <EmailStep
              email={email}
              setEmail={setEmail}
              submitted={submitted}
              emailError={emailError}
              setEmailError={setEmailError}
              validateEmail={validateEmail}
              onSendOtp={handleSendOtp}
            />
          )}

          {step === 2 && (
            <OtpStep
              otp={otp}
              otpRefs={otpRefs}
              submitted={submitted}
              otpError={otpError}
              cooldown={cooldown}
              onOtpChange={handleOtpChange}
              onOtpKeyDown={handleOtpKeyDown}
              onOtpPaste={handleOtpPaste}
              onResendOtp={handleResendOtp}
              onVerifyOtp={handleVerifyOtp}
            />
          )}

          {step === 3 && (
            <ResetPasswordStep
              passwords={passwords}
              setPasswords={setPasswords}
              passwordErrors={passwordErrors}
              setPasswordErrors={setPasswordErrors}
              submitted={submitted}
              showNew={showNew}
              setShowNew={setShowNew}
              showConfirm={showConfirm}
              setShowConfirm={setShowConfirm}
              validatePasswords={validatePasswords}
              onResetPassword={handleResetPassword}
            />
          )}

        </div>
      </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-gray-200 py-5 px-4 text-center">
        <p className="text-gray-700 text-sm font-semibold mb-1.5">Need Help?</p>
        <p className="text-gray-400 text-xs leading-relaxed max-w-lg mx-auto">
          By continuing, you agree to the{" "}
          <button
            className="text-gray-600 font-semibold hover:underline"
            onClick={() => router.push("/termsAndConditions")}
          >
            Terms
          </button>{" "}
          and{" "}
          <button
            className="text-gray-600 font-semibold hover:underline"
            onClick={() => router.push("/privacyPolicy")}
          >
            Privacy Policy
          </button>
          , and to receive updates from JR Security.{" "}
          <button className="text-gray-400 hover:underline">Unsubscribe anytime.</button>
        </p>
      </div>

    </div>
  );
}
