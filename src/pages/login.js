import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { MdEmail, MdPassword } from "react-icons/md";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { ArrowRight, Check, Leaf, ShieldCheck, Zap, Cloud } from "lucide-react";
import { useAppDispatch } from "@/redux/hooks";
import { loginUser, verifyLoginOtp } from "@/redux/actions/userActions";
import { Api } from "@/services/service";

const FEATURES = [
  { icon: ShieldCheck, label: "Secure Admin Access" },
  { icon: Zap, label: "OTP Verification" },
  { icon: Cloud, label: "KTG Veda Wellness" },
];

export default function Login(props) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [submitted, setSubmitted] = useState(false);
  const [userDetail, setUserDetail] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const [otpStep, setOtpStep] = useState(null);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const otpRefs = useRef([]);
  const [cooldown, setCooldown] = useState(0);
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

  const submit = async (creds = userDetail) => {
    setSubmitted(true);
    if (!creds.username || !creds.password) {
      props.toaster({ type: "error", message: "Missing credentials" });
      return;
    }
    try {
      props.loader(true);
      const res = await dispatch(
        loginUser({ email: creds.username, password: creds.password }, router),
      );
      if (res?.requiresOtp) {
        setOtpStep({ token: res.otpToken, email: res.email });
        setResendAt(Date.now() + 30000);
        setOtp(["", "", "", ""]);
        props.toaster({ type: "success", message: "We emailed you a sign-in code" });
        setTimeout(() => otpRefs.current[0]?.focus(), 50);
      } else if (res?.success) {
        setUserDetail({ username: "", password: "" });
        props.toaster({ type: "success", message: "Login successful" });
      } else {
        props.toaster({ type: "error", message: res?.message || "You are not authorized" });
      }
    } catch (err) {
      props.toaster({ type: "error", message: err?.message || "Login failed" });
    } finally {
      props.loader(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 3) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) otpRefs.current[index - 1]?.focus();
    if (e.key === "Enter") submitOtp();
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

  const submitOtp = async () => {
    const code = otp.join("");
    if (code.length < 4) {
      props.toaster({ type: "error", message: "Enter the complete 4-digit code" });
      return;
    }
    try {
      props.loader(true);
      const res = await dispatch(verifyLoginOtp({ otp: code, token: otpStep.token }, router));
      if (res?.success) {
        props.toaster({ type: "success", message: "Login successful" });
      } else {
        props.toaster({ type: "error", message: res?.message || "Verification failed" });
      }
    } catch (err) {
      props.toaster({ type: "error", message: err?.message || "Verification failed" });
      setOtp(["", "", "", ""]);
      otpRefs.current[0]?.focus();
    } finally {
      props.loader(false);
    }
  };

  const resendOtp = async () => {
    if (cooldown > 0) return;
    try {
      props.loader(true);
      const res = await Api("post", "auth/login/resend", { token: otpStep.token }, router);
      if (res?.status) {
        setOtpStep({ token: res.data.token, email: res.data.email });
        setResendAt(Date.now() + 30000);
        setOtp(["", "", "", ""]);
        otpRefs.current[0]?.focus();
        props.toaster({ type: "success", message: "A new code was sent" });
      }
    } catch (err) {
      props.toaster({ type: "error", message: err?.message || "Could not resend the code" });
    } finally {
      props.loader(false);
    }
  };

  const backToPassword = () => {
    setOtpStep(null);
    setOtp(["", "", "", ""]);
  };

  const inputCls = (hasError) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 border transition-all ${hasError
      ? "border-red-300 bg-red-50"
      : "border-[#DCE5D8] bg-[#F8F5E9]/60 focus-within:border-[#397A50] focus-within:bg-white"
    }`;

  return (
    <div className="min-h-screen bg-[#F8F5E9] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl overflow-hidden rounded-3xl border border-[#DCE5D8] bg-white shadow-sm grid lg:grid-cols-12">
        {/* Left Botanical Column */}
        <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden p-10 bg-[#174D32]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero-ayurveda.jpg"
            alt="KTG Veda Ayurvedic Apothecary"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#113B26]/95 via-[#174D32]/55 to-[#174D32]/40"
          />

          <div className="relative z-10 flex items-center gap-2.5 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
              <Leaf className="h-5 w-5 text-[#E9F1E5]" />
            </span>
            <div>
              <span className="block text-xl font-bold tracking-tight">KTG Veda</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E9F1E5]">
                Admin Console
              </span>
            </div>
          </div>

          <div className="relative z-10 space-y-5 text-white">
            <div className="space-y-2">
              <h2 className="text-3xl xl:text-4xl leading-[1.15] font-bold tracking-tight">
                Rooted in Ayurveda.
                <span className="block text-[#E9F1E5]">Built for Operations.</span>
              </h2>
              <p className="text-[#E9F1E5]/90 max-w-sm text-sm leading-relaxed">
                Manage customers, leads, Ayurvedic formulations, orders, and storefront content from one unified workspace.
              </p>
            </div>

            <ul className="grid grid-cols-3 gap-2.5">
              {FEATURES.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-2.5 py-3 text-center backdrop-blur-md"
                >
                  <Icon size={15} className="text-[#E9F1E5]" />
                  <span className="text-white text-[11px] font-medium leading-tight">{label}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
              <span className="bg-[#E9F1E5] text-[#174D32] flex w-8 h-8 shrink-0 items-center justify-center rounded-xl">
                <Check size={15} strokeWidth={2.5} />
              </span>
              <div>
                <p className="text-white text-xs font-semibold">Protected Admin Access</p>
                <p className="text-[#E9F1E5]/80 text-[11px]">Role-based JWT &amp; OTP verification.</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Auth Card Column */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-sm">
            <div className="text-center mb-7">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9F1E5] text-[#174D32]">
                <Leaf className="h-6 w-6" />
              </div>

              {otpStep ? (
                <>
                  <h1 className="mt-4 text-2xl font-bold text-[#174D32]">Check your email</h1>
                  <p className="text-sm text-[#4A5D52] mt-1">
                    Enter the 4-digit code sent to{" "}
                    <span className="font-semibold text-[#15241C]">{otpStep?.email}</span>
                  </p>
                </>
              ) : (
                <>
                  <h1 className="mt-4 text-3xl font-bold text-[#174D32] tracking-tight">
                    Welcome Back
                  </h1>
                  <p className="text-sm text-[#4A5D52] mt-1">
                    Sign in to your KTG Veda admin account
                  </p>
                </>
              )}
            </div>

            {otpStep ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitOtp();
                }}
              >
                <div className="flex justify-between gap-2 mb-6" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className={`w-14 h-14 text-center text-2xl font-bold text-[#174D32] caret-[#174D32] rounded-xl border-2 outline-none transition-all focus:border-[#397A50] focus:bg-white ${digit ? "border-[#397A50] bg-[#E9F1E5]/50" : "border-[#DCE5D8] bg-[#F8F5E9]/60"
                        }`}
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#174D32] hover:bg-[#113B26] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Verify &amp; Sign In
                </button>
                <div className="flex justify-between mt-4 text-xs">
                  <button type="button" className="text-[#4A5D52] hover:underline cursor-pointer" onClick={backToPassword}>
                    Back
                  </button>
                  <button
                    type="button"
                    className="text-[#397A50] font-semibold hover:underline disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    onClick={resendOtp}
                    disabled={cooldown > 0}
                  >
                    {cooldown > 0 ? `Resend in 0:${String(cooldown).padStart(2, "0")}` : "Resend code"}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <div className="mb-4">
                  <label className="block text-xs font-semibold text-[#15241C] mb-1.5">
                    Email Address
                  </label>
                  <div className={inputCls(submitted && !userDetail.username)}>
                    <MdEmail className="text-[#397A50] text-lg shrink-0" />
                    <input
                      type="email"
                      placeholder="admin@ktgveda.com"
                      className="bg-transparent outline-none w-full text-sm text-[#15241C] placeholder-[#4A5D52]/60"
                      value={userDetail.username}
                      onChange={(e) => setUserDetail({ ...userDetail, username: e.target.value })}
                    />
                  </div>
                  {submitted && !userDetail.username && (
                    <p className="text-red-500 text-xs mt-1">Email is required</p>
                  )}
                </div>

                <div className="mb-2">
                  <label className="block text-xs font-semibold text-[#15241C] mb-1.5">
                    Password
                  </label>
                  <div className={inputCls(submitted && !userDetail.password)}>
                    <MdPassword className="text-[#397A50] text-lg shrink-0" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      className="bg-transparent outline-none w-full text-sm text-[#15241C] placeholder-[#4A5D52]/60 pr-2"
                      value={userDetail.password}
                      onChange={(e) => setUserDetail({ ...userDetail, password: e.target.value.trim() })}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword((v) => !v)}
                      className="text-[#4A5D52] hover:text-[#174D32] transition-colors cursor-pointer"
                    >
                      {showPassword ? <IoEyeOutline size={17} /> : <IoEyeOffOutline size={17} />}
                    </button>
                  </div>
                  {submitted && !userDetail.password && (
                    <p className="text-red-500 text-xs mt-1">Password is required</p>
                  )}
                </div>

                <div className="flex justify-end mt-2 mb-6">
                  <button
                    type="button"
                    className="text-xs text-[#397A50] font-semibold hover:text-[#174D32] hover:underline cursor-pointer"
                    onClick={() => router.push("/forgot-password")}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-full bg-[#174D32] hover:bg-[#113B26] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Sign In
                  <ArrowRight size={16} />
                </button>
              </form>
            )}

            <p className="text-[#4A5D52] text-xs text-center mt-8">
              &copy; {new Date().getFullYear()} KTG Veda. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
