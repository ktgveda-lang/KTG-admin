import { MdEmail, MdLock, MdCheckCircle } from "react-icons/md";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";

const inputCls = (hasError) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 border transition-all ${
    hasError
      ? "border-red-300 bg-red-50"
      : "border-gray-200 bg-gray-50 focus-within:border-[#FBB701] focus-within:bg-white"
  }`;

export function StepIndicator({ step }) {
  return (
    <div className="flex items-center gap-2 mb-7">
      {[1, 2, 3].map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all border-2 ${
              step > s
                ? "bg-[#FBB701] border-[#FBB701] text-white"
                : step === s
                ? "bg-white border-[#FBB701] text-[#FBB701]"
                : "bg-gray-100 border-gray-200 text-gray-400"
            }`}
          >
            {step > s ? <MdCheckCircle className="text-sm" /> : s}
          </div>
          {s < 3 && (
            <div
              className={`h-px w-8 transition-all ${step > s ? "bg-[#FBB701]" : "bg-gray-200"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function EmailStep({
  email,
  setEmail,
  submitted,
  emailError,
  setEmailError,
  validateEmail,
  onSendOtp,
}) {
  return (
    <>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
        Email address
      </label>
      <div className={inputCls(submitted && emailError)}>
        <MdEmail className="text-gray-400 text-lg shrink-0" />
        <input
          type="email"
          placeholder="name@email.com"
          className="bg-transparent outline-none w-full text-sm text-gray-800 placeholder-gray-400"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (submitted) setEmailError(validateEmail(e.target.value));
          }}
          onKeyDown={(e) => e.key === "Enter" && onSendOtp()}
        />
      </div>
      {submitted && emailError && (
        <p className="text-red-500 text-xs mt-1">{emailError}</p>
      )}

      <button
        onClick={onSendOtp}
        className="mt-6 w-full py-3 rounded-xl bg-[#FBB701] hover:bg-[#E5A600] text-white text-sm font-semibold transition-colors"
      >
        Send OTP
      </button>
    </>
  );
}

export function OtpStep({
  otp,
  otpRefs,
  submitted,
  otpError,
  cooldown,
  onOtpChange,
  onOtpKeyDown,
  onOtpPaste,
  onResendOtp,
  onVerifyOtp,
}) {
  return (
    <>
      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Enter 4-digit OTP
      </label>

      <div className="flex justify-between gap-3 mb-2" onPaste={onOtpPaste}>
        {otp.map((digit, i) => (
          <input
            key={i}
            ref={(el) => (otpRefs.current[i] = el)}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            value={digit}
            onChange={(e) => onOtpChange(i, e.target.value)}
            onKeyDown={(e) => onOtpKeyDown(i, e)}
            className={`w-14 h-14 text-center text-2xl font-bold text-gray-900 caret-[#FBB701] rounded-xl border-2 outline-none transition-all focus:border-[#FBB701] focus:bg-white ${
              submitted && otpError
                ? "border-red-300 bg-red-50"
                : digit
                ? "border-[#FBB701] bg-[#FBB701]/5"
                : "border-gray-200 bg-gray-50"
            }`}
          />
        ))}
      </div>

      {submitted && otpError && (
        <p className="text-red-500 text-xs mt-2">{otpError}</p>
      )}

      <p className="text-xs text-gray-400 mt-3">
        Didn&apos;t receive the code?{" "}
        <button
          onClick={onResendOtp}
          disabled={cooldown > 0}
          className="text-[#FBB701] font-semibold hover:underline disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {cooldown > 0 ? `Resend OTP in 0:${String(cooldown).padStart(2, "0")}` : "Resend OTP"}
        </button>
      </p>

      <button
        onClick={onVerifyOtp}
        className="mt-6 w-full py-3 rounded-xl bg-[#FBB701] hover:bg-[#E5A600] text-white text-sm font-semibold transition-colors"
      >
        Verify OTP
      </button>
    </>
  );
}

export function ResetPasswordStep({
  passwords,
  setPasswords,
  passwordErrors,
  setPasswordErrors,
  submitted,
  showNew,
  setShowNew,
  showConfirm,
  setShowConfirm,
  validatePasswords,
  onResetPassword,
}) {
  return (
    <>
      <div className="mb-4">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          New Password
        </label>
        <div className={inputCls(submitted && passwordErrors.newPassword)}>
          <MdLock className="text-gray-400 text-lg shrink-0" />
          <input
            type={showNew ? "text" : "password"}
            placeholder="Min. 8 characters"
            className="bg-transparent outline-none w-full text-sm text-gray-800 placeholder-gray-400"
            value={passwords.newPassword}
            onChange={(e) => {
              const updated = { ...passwords, newPassword: e.target.value };
              setPasswords(updated);
              if (submitted) setPasswordErrors(validatePasswords(updated));
            }}
          />
          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showNew ? <IoEyeOutline size={17} /> : <IoEyeOffOutline size={17} />}
          </button>
        </div>
        {submitted && passwordErrors.newPassword && (
          <p className="text-red-500 text-xs mt-1">{passwordErrors.newPassword}</p>
        )}
      </div>

      <div className="mb-3">
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Confirm Password
        </label>
        <div className={inputCls(submitted && passwordErrors.confirmPassword)}>
          <MdLock className="text-gray-400 text-lg shrink-0" />
          <input
            type={showConfirm ? "text" : "password"}
            placeholder="Re-enter new password"
            className="bg-transparent outline-none w-full text-sm text-gray-800 placeholder-gray-400"
            value={passwords.confirmPassword}
            onChange={(e) => {
              const updated = { ...passwords, confirmPassword: e.target.value };
              setPasswords(updated);
              if (submitted) setPasswordErrors(validatePasswords(updated));
            }}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showConfirm ? <IoEyeOutline size={17} /> : <IoEyeOffOutline size={17} />}
          </button>
        </div>
        {submitted && passwordErrors.confirmPassword && (
          <p className="text-red-500 text-xs mt-1">{passwordErrors.confirmPassword}</p>
        )}
      </div>

      {/* Password rules */}
      <div className="space-y-1.5 mt-3">
        {[
          { label: "At least 8 characters", test: passwords.newPassword.length >= 8 },
          { label: "One uppercase letter", test: /[A-Z]/.test(passwords.newPassword) },
          { label: "One number or symbol", test: /[0-9]|[^A-Za-z0-9]/.test(passwords.newPassword) },
        ].map((rule) => (
          <div key={rule.label} className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full transition-all ${rule.test ? "bg-[#FBB701]" : "bg-gray-300"}`} />
            <span className={`text-xs transition-colors ${rule.test ? "text-[#FBB701]" : "text-gray-400"}`}>
              {rule.label}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={onResetPassword}
        className="mt-6 w-full py-3 rounded-xl bg-[#FBB701] hover:bg-[#E5A600] text-white text-sm font-semibold transition-colors"
      >
        Reset Password
      </button>
    </>
  );
}
