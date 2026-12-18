import React, { useState, useRef, useEffect, useCallback } from "react";

import {
  X,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  ChevronDown,
  Check,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Mail,
  Lock,
  UserRound,
} from "lucide-react";

import { useDispatch } from "react-redux";

import {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useSignupMutation,
  useLoginMutation,
  useForgotPasswordMutation,
  useVerifyForgotPasswordOtpMutation,
  useResetPasswordMutation,
} from "../../Redux/api/publicApiSlice";

import { setCredentials } from "../../Redux/authSlice";

import TremsandCondition from "../../TremsandCondition";
import Privacypolicy from "../../Privacypolicy";
import Disclamer from "../../Disclamer";

// ========================================
// SHARED STYLES
// ========================================

const inputBase =
  "w-full rounded-xl border bg-gray-50/60 py-2.5 px-3.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:bg-white focus:ring-4";

const labelBase = "mb-1 block text-sm font-medium text-gray-700";

const primaryBtn =
  "flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#2A57C4] py-3 text-sm font-semibold text-white shadow-lg shadow-[#2A57C4]/25 transition hover:bg-[#2249a6] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2A57C4]/30 disabled:cursor-not-allowed disabled:opacity-60";

const getInputClass = (hasError = false, extra = "") =>
  `${inputBase} ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-500/10"
      : "border-gray-300 focus:border-[#2A57C4] focus:ring-[#2A57C4]/15"
  } ${extra}`;

// ========================================
// TOP RIGHT TOAST
// ========================================

const ToastContainer = ({ toast, onClose }) => {
  if (!toast) return null;

  const isSuccess = toast.type === "success";

  return (
    <div className="fixed right-4 top-4 z-[20000] w-[calc(100%-2rem)] max-w-sm animate-[toastIn_0.3s_ease-out] sm:right-6 sm:top-6">
      <div
        className={`flex items-start gap-3 rounded-xl border bg-white p-4 shadow-2xl ${
          isSuccess ? "border-green-200" : "border-red-200"
        }`}
      >
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-green-100 text-green-600"
              : "bg-red-100 text-red-600"
          }`}
        >
          {isSuccess ? <CheckCircle2 size={21} /> : <AlertCircle size={21} />}
        </div>

        <div className="min-w-0 flex-1">
          <h4
            className={`text-sm font-semibold ${
              isSuccess ? "text-green-700" : "text-red-700"
            }`}
          >
            {toast.title}
          </h4>

          <p className="mt-1 break-words text-sm leading-5 text-gray-600">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="shrink-0 cursor-pointer text-gray-400 transition hover:text-gray-700"
          aria-label="Close notification"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};

// ========================================
// FIELD COMPONENT
// ========================================

const Field = ({ label, required, children, error }) => (
  <div className="min-w-0">
    <label className={labelBase}>
      {label}
      {required && <span className="ml-0.5 text-red-500">*</span>}
    </label>

    <div className="relative">{children}</div>

    {error && (
      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
        <AlertCircle size={13} className="shrink-0" />
        {error}
      </p>
    )}
  </div>
);

// ========================================
// PASSWORD INPUT
// ========================================

const PasswordInput = ({
  value,
  onChange,
  placeholder,
  show,
  onToggle,
  error,
  autoComplete,
  ariaLabel,
}) => (
  <>
    <input
      type={show ? "text" : "password"}
      autoComplete={autoComplete}
      aria-label={ariaLabel || placeholder}
      aria-invalid={Boolean(error)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={getInputClass(error, "pr-11")}
    />

    <button
      type="button"
      onClick={onToggle}
      aria-label={show ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-700"
    >
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </>
);

// ========================================
// CUSTOM DROPDOWN
// ========================================

const industryOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const CustomSelect = ({
  value,
  onChange,
  options,
  placeholder,
  ariaLabel,
  error,
}) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const wrapRef = useRef(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e) => {
      if (!wrapRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [open]);

  const openList = () => {
    setActive(
      Math.max(
        options.findIndex((o) => o.value === value),
        0,
      ),
    );

    setOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();

      if (!open) return openList();

      const move = e.key === "ArrowDown" ? 1 : -1;

      setActive((i) => (i + move + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();

      if (!open) return openList();

      onChange(options[active].value);
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${selected?.label || placeholder}`}
        className={`${getInputClass(error)} flex cursor-pointer items-center justify-between text-left`}
      >
        <span className={selected ? "text-gray-900" : "text-gray-400"}>
          {selected?.label || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`text-gray-400 transition-transform ${
            open ? "rotate-180 text-[#2A57C4]" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              onMouseEnter={() => setActive(index)}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm transition ${
                index === active ? "bg-[#2A57C4]/10" : ""
              } ${
                option.value === value
                  ? "font-semibold text-[#2A57C4]"
                  : "text-gray-700"
              }`}
            >
              {option.label}
              {option.value === value && <Check size={16} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// ========================================
// LEGAL POPUP
// ========================================

const LegalPopup = ({ onClose, label, children }) => (
  <div
    className="fixed inset-0 z-[10000] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      className="relative my-8 max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={onClose}
        className="sticky right-3 top-3 z-10 ml-auto mr-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-gray-700 shadow-md transition hover:bg-gray-100 hover:text-black"
        aria-label={label}
      >
        <X size={20} />
      </button>

      {children}
    </div>
  </div>
);

// Authentication helpers: never read a token from signup, send-OTP,
// or an earlier login challenge response.
const getUserFromResponse = (res) =>
  res?.data?.user || res?.user || res?.data || {};

const getTokenFromResponse = (res) => {
  const user = getUserFromResponse(res);
  const candidates = [
    res?.access_token,
    res?.data?.access_token,
    res?.token,
    res?.data?.token,
    user?.access_token,
    user?.token,
  ];
  return (
    candidates
      .find(
        (value) =>
          typeof value === "string" &&
          value.trim().length > 0 &&
          !/^(null|undefined|false|true|0)$/i.test(value.trim()),
      )
      ?.trim() || null
  );
};

// API success and account approval are different fields. A successful
// registration may return { status: true, data: { status: 0, ... } }.
const isFailureFlag = (value) =>
  value === false ||
  value === 0 ||
  (typeof value === "string" &&
    /^(false|0|failed|failure|error)$/i.test(value.trim()));

const isAccountRecord = (value) =>
  Boolean(
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    (value.id != null || value.email != null || value.name != null),
  );

const assertApiSuccess = (res, fallback) => {
  const outerFlags = [res?.status, res?.success].filter((v) => v != null);
  // Only consider nested envelope flags if there are no top-level flags.
  // A user's nested status is NOT the API success flag.
  const flags = outerFlags.length
    ? outerFlags
    : [
        isAccountRecord(res?.data) ? undefined : res?.data?.status,
        res?.data?.success,
      ];
  if (!res || flags.some(isFailureFlag)) {
    throw new Error(res?.message || res?.data?.message || fallback);
  }
};

const assertLoginApproved = (res) => {
  const user = getUserFromResponse(res);
  const message = String(res?.message || res?.data?.message || "");
  const pendingMessage =
    /pending.*approval|awaiting.*approval|not (?:yet )?approved|approval.*pending|not been approved/i.test(
      message,
    );
  const pendingAccount =
    isAccountRecord(user) &&
    (user.status === 0 || user.status === "0" || user.status === false);
  if (pendingMessage || pendingAccount) {
    throw new Error(
      pendingMessage
        ? message
        : "Your account is pending admin approval. Please try again after approval.",
    );
  }
};

// Never persist sensitive account fields or a complete API envelope.
const getSafeUser = (res, email) => {
  const candidate = getUserFromResponse(res);
  const user = isAccountRecord(candidate) ? candidate : {};
  const safeUser = Object.fromEntries(
    Object.entries(user).filter(
      ([key]) => !/password|otp|token|secret|remember|credential/i.test(key),
    ),
  );
  return { ...safeUser, email: safeUser.email || email.trim() };
};

const isOtpRequired = (res) => {
  const data = res?.data || {};

  const message = String(res?.message || data?.message || "").toLowerCase();

  return (
    res?.requires_otp === true ||
    res?.otp_required === true ||
    res?.need_otp === true ||
    res?.is_otp_required === true ||
    res?.otp_sent === true ||
    data?.requires_otp === true ||
    data?.otp_required === true ||
    data?.need_otp === true ||
    data?.is_otp_required === true ||
    data?.otp_sent === true ||
    res?.status === "otp_required" ||
    data?.status === "otp_required" ||
    message.includes("otp sent") ||
    message.includes("otp has been sent") ||
    message.includes("verify otp")
  );
};

const buildCredentials = (res, email) => {
  assertLoginApproved(res);
  assertApiSuccess(res, "Authentication failed.");
  const token = getTokenFromResponse(res);
  if (!token) {
    throw new Error(
      "Authentication token was not returned by the API. Please login again.",
    );
  }
  const user = getSafeUser(res, email);
  return {
    token,
    user,
    email: user?.email || email.trim(),
    firstName: user?.firstName || user?.first_name || user?.name || "",
    lastName: user?.lastName || user?.last_name || "",
    subscription:
      res?.data?.subscription ??
      res?.subscription ??
      user?.subscription ??
      null,
    status: true,
    message: res?.message || res?.data?.message || "Login successful.",
  };
};

// ========================================
// FORGOT PASSWORD — rendered inside the existing LoginAuth modal
// ========================================

// Confirm these recovery-specific API fields against your backend.
// The verified response must return a dedicated, short-lived reset_token.
const RECOVERY_OTP_LENGTH = 4;
const RECOVERY_RESEND_SECONDS = 30;

const isRecoverySuccess = (res) => {
  const flags = [
    res?.success,
    res?.status,
    res?.data?.success,
    res?.data?.status,
  ].filter((flag) => flag != null);
  return (
    !flags.some(isFailureFlag) &&
    flags.some(
      (flag) =>
        flag === true ||
        flag === 1 ||
        /^(true|1|success|ok)$/i.test(String(flag)),
    )
  );
};

const requireRecoverySuccess = (res, fallback) => {
  if (!isRecoverySuccess(res)) throw new Error(fallback);
};

const getRecoveryToken = (res) => {
  const token = res?.data?.reset_token ?? res?.reset_token;
  if (
    typeof token !== "string" ||
    !token.trim() ||
    /^(null|undefined|false|true|0)$/i.test(token.trim())
  ) {
    throw new Error(
      "Password recovery could not be completed. Please request a new code or contact support.",
    );
  }
  return token;
};

const ForgotPasswordFlow = ({ initialEmail, onBackToLogin, showToast }) => {
  const [stage, setStage] = useState("email"); // email | otp | password | success
  const [recoveryEmail, setRecoveryEmail] = useState(initialEmail || "");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pending, setPending] = useState("");
  const [seconds, setSeconds] = useState(0);

  const [forgotPassword, { reset: clearForgotResult }] =
    useForgotPasswordMutation();
  const [verifyForgotPasswordOtp, { reset: clearVerifyResult }] =
    useVerifyForgotPasswordOtpMutation();
  const [resetPassword, { reset: clearResetResult }] =
    useResetPasswordMutation();

  const alive = useRef(true);
  const request = useRef(null);
  const locked = useRef(false);
  const nextResendAt = useRef(0);
  const otpInput = useRef(null);
  const busy = Boolean(pending);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (stage !== "otp" && stage !== "email") return;
    const tick = () =>
      setSeconds(
        Math.max(0, Math.ceil((nextResendAt.current - Date.now()) / 1000)),
      );
    tick();
    const timer = setInterval(tick, 250);
    if (stage === "otp") otpInput.current?.focus();
    return () => clearInterval(timer);
  }, [stage]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => ({
      ...prev,
      [field]: undefined,
      form: undefined,
    }));
  };

  const begin = (action) => {
    if (locked.current) return false;
    locked.current = true;
    setPending(action);
    setFieldErrors({});
    return true;
  };

  const finish = () => {
    request.current = null;
    locked.current = false;
    if (alive.current) setPending("");
  };

  const startCooldown = () => {
    nextResendAt.current = Date.now() + RECOVERY_RESEND_SECONDS * 1000;
    setSeconds(RECOVERY_RESEND_SECONDS);
  };

  const clearProof = () => {
    setResetToken("");
    setOtpCode("");
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirm(false);
    clearVerifyResult();
    clearResetResult();
  };

  const changeEmail = () => {
    if (locked.current) return;
    clearProof();
    setVerifiedEmail("");
    setFieldErrors({});
    setStage("email");
  };

  const backToLogin = () => {
    if (locked.current) return;
    clearProof();
    onBackToLogin(verifiedEmail || recoveryEmail.trim());
  };

  const sendRecoveryOtp = async (resend = false) => {
    if (locked.current || Date.now() < nextResendAt.current) return;
    const targetEmail = resend ? verifiedEmail : recoveryEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
      setFieldErrors({ email: "Please enter a valid email address." });
      return;
    }
    if (!begin(resend ? "resend" : "send")) return;

    // Enforce the local cooldown even when the server returns an error.
    // Server-side rate limits remain mandatory.
    startCooldown();
    clearProof();

    try {
      const action = forgotPassword({ email: targetEmail });
      request.current = action;
      const res = await action.unwrap();
      if (!alive.current) return;
      requireRecoverySuccess(
        res,
        "Unable to continue email verification. Please try again.",
      );

      setVerifiedEmail(targetEmail);
      setRecoveryEmail(targetEmail);
      setStage("otp");
      showToast(
        "success",
        "Check your email",
        "If an eligible account exists, a verification code will be sent.",
      );
    } catch {
      if (!alive.current) return;
      // Avoid displaying account existence or private account details.
      setFieldErrors({
        form: "Unable to request a verification code. Please try again shortly.",
      });
    } finally {
      if (alive.current) clearForgotResult();
      finish();
    }
  };

  const verifyRecoveryOtp = async () => {
    if (locked.current || stage !== "otp") return;
    if (!new RegExp("^\\d{" + RECOVERY_OTP_LENGTH + "}$").test(otpCode)) {
      setFieldErrors({
        otp: "Please enter the complete " + RECOVERY_OTP_LENGTH + "-digit OTP.",
      });
      return;
    }
    if (!begin("verify")) return;

    try {
      const action = verifyForgotPasswordOtp({
        email: verifiedEmail,
        otp: otpCode,
      });
      request.current = action;
      const res = await action.unwrap();
      if (!alive.current) return;
      requireRecoverySuccess(
        res,
        "Invalid or expired verification code. Please try again.",
      );
      // Only verification of this recovery OTP can supply reset authority.
      // Never substitute a login token, email address or client-side flag.
      const proof = getRecoveryToken(res);
      setResetToken(proof);
      setOtpCode("");
      setStage("password");
    } catch {
      if (!alive.current) return;
      setOtpCode("");
      setFieldErrors({
        otp: "Verification could not be completed. Check the code or request a new OTP.",
      });
    } finally {
      if (alive.current) clearVerifyResult();
      finish();
    }
  };

  const submitNewPassword = async () => {
    if (locked.current || stage !== "password") return;
    if (!resetToken || !verifiedEmail) {
      clearProof();
      setStage("email");
      setFieldErrors({
        form: "Please verify your email again before resetting your password.",
      });
      return;
    }

    const validation = {};
    if (newPassword.length < 8)
      validation.password = "Password must be at least 8 characters long.";
    if (!confirmPassword) validation.confirm = "Please confirm your password.";
    else if (confirmPassword !== newPassword)
      validation.confirm = "Passwords do not match.";
    if (Object.keys(validation).length) {
      setFieldErrors(validation);
      return;
    }
    if (!begin("reset")) return;

    try {
      const action = resetPassword({
        email: verifiedEmail,
        reset_token: resetToken,
        password: newPassword,
        confirmed_password: confirmPassword,
      });
      request.current = action;
      const res = await action.unwrap();
      if (!alive.current) return;
      requireRecoverySuccess(res, "Password reset failed.");
      clearProof();
      setStage("success");
    } catch (error) {
      if (!alive.current) return;
      // A rejected proof must be obtained again; never retry without it.
      const status = Number(error?.status);
      if (
        status === 401 ||
        status === 403 ||
        status === 410 ||
        error?.data?.errors?.reset_token
      ) {
        clearProof();
        setStage("email");
        setFieldErrors({
          form: "Your reset session is no longer valid. Please request a new OTP.",
        });
      } else {
        setFieldErrors({
          form: "Password could not be reset. Check the password requirements or request a new code.",
        });
      }
    } finally {
      if (alive.current) clearResetResult();
      finish();
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (stage === "email") sendRecoveryOtp();
    else if (stage === "otp") verifyRecoveryOtp();
    else if (stage === "password") submitNewPassword();
  };

  const backClass =
    "inline-flex items-center justify-center gap-1.5 text-sm font-medium text-[#2A57C4] hover:underline disabled:cursor-not-allowed disabled:opacity-50";
  const stepNumber = stage === "email" ? 1 : stage === "otp" ? 2 : 3;
  const heading =
    stage === "email"
      ? "Forgot password?"
      : stage === "otp"
        ? "Verify your email"
        : "Create new password";

  if (stage === "success")
    return (
      <div className="py-8 text-center" role="status">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckCircle2 size={34} />
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-gray-900">
          Password reset successful!
        </h2>
        <p className="mb-6 text-sm leading-6 text-gray-500">
          Your password has been updated. Log in using your new password.
        </p>
        <button type="button" onClick={backToLogin} className={primaryBtn}>
          Back to Login
        </button>
      </div>
    );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-5 flex items-center gap-2">
        {[1, 2, 3].map((number) => (
          <span
            key={number}
            className={`h-1.5 w-10 rounded-full ${number <= stepNumber ? "bg-[#2A57C4]" : "bg-gray-200"}`}
          />
        ))}
        <span className="ml-2 text-xs text-gray-500">
          Step {stepNumber} of 3
        </span>
      </div>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2A57C4]/10 text-[#2A57C4]">
        {stage === "otp" ? <ShieldCheck size={28} /> : <Lock size={27} />}
      </div>
      <h2 className="mb-2 pr-8 text-2xl font-semibold text-gray-900">
        {heading}
      </h2>

      {stage === "email" && (
        <>
          <p className="mb-6 text-sm leading-6 text-gray-500">
            Enter the email address linked to your account to reset your
            password.
          </p>
          <div className="mb-5">
            <Field label="Email ID" required error={fieldErrors.email}>
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="email"
                autoComplete="email"
                aria-label="Registered email address"
                aria-invalid={Boolean(fieldErrors.email)}
                value={recoveryEmail}
                disabled={busy}
                onChange={(event) => {
                  setRecoveryEmail(event.target.value);
                  clearFieldError("email");
                }}
                placeholder="you@company.com"
                className={getInputClass(
                  fieldErrors.email,
                  "pl-10 disabled:opacity-60",
                )}
              />
            </Field>
          </div>
        </>
      )}

      {stage === "otp" && (
        <>
          <p className="mb-2 text-sm leading-6 text-gray-500">
            Enter the {RECOVERY_OTP_LENGTH}-digit verification code sent to:
          </p>
          <div className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1">
            <strong className="min-w-0 break-all text-sm font-semibold text-gray-900">
              {verifiedEmail}
            </strong>
            <button
              type="button"
              onClick={changeEmail}
              disabled={busy}
              className={backClass}
            >
              Change email
            </button>
          </div>
          <div className="mb-5">
            <Field label="Verification code" required error={fieldErrors.otp}>
              <input
                ref={otpInput}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                aria-label="Verification code"
                aria-invalid={Boolean(fieldErrors.otp)}
                maxLength={RECOVERY_OTP_LENGTH}
                value={otpCode}
                disabled={busy}
                onChange={(event) => {
                  setOtpCode(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, RECOVERY_OTP_LENGTH),
                  );
                  clearFieldError("otp");
                }}
                placeholder={Array(RECOVERY_OTP_LENGTH).fill("–").join("")}
                className={getInputClass(
                  fieldErrors.otp,
                  "h-16 text-center text-2xl font-semibold tracking-[0.45em] disabled:opacity-60",
                )}
              />
            </Field>
          </div>
        </>
      )}

      {stage === "password" && (
        <>
          <p className="mb-5 text-sm leading-6 text-gray-500">
            Set a new password for{" "}
            <strong className="break-all text-gray-800">{verifiedEmail}</strong>
            .
          </p>
          <fieldset
            disabled={busy}
            className="mb-5 space-y-4 disabled:opacity-60"
          >
            <Field label="New password" required error={fieldErrors.password}>
              <PasswordInput
                value={newPassword}
                onChange={(value) => {
                  setNewPassword(value);
                  clearFieldError("password");
                  clearFieldError("confirm");
                }}
                placeholder="Minimum 8 characters"
                show={showNewPassword}
                onToggle={() => setShowNewPassword((prev) => !prev)}
                error={fieldErrors.password}
                autoComplete="new-password"
                ariaLabel="New password"
              />
            </Field>
            <Field
              label="Confirm new password"
              required
              error={fieldErrors.confirm}
            >
              <PasswordInput
                value={confirmPassword}
                onChange={(value) => {
                  setConfirmPassword(value);
                  clearFieldError("confirm");
                }}
                placeholder="Re-enter new password"
                show={showConfirm}
                onToggle={() => setShowConfirm((prev) => !prev)}
                error={fieldErrors.confirm}
                autoComplete="new-password"
                ariaLabel="Confirm new password"
              />
            </Field>
          </fieldset>
        </>
      )}

      {fieldErrors.form && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{fieldErrors.form}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={busy || (stage === "email" && seconds > 0)}
        className={primaryBtn}
      >
        {busy && pending !== "resend" && (
          <Loader2 size={18} className="animate-spin" />
        )}
        {stage === "email"
          ? pending === "send"
            ? "Sending OTP..."
            : seconds > 0
              ? `Try again in ${seconds}s`
              : "Send OTP"
          : stage === "otp"
            ? pending === "verify"
              ? "Verifying OTP..."
              : "Verify OTP"
            : pending === "reset"
              ? "Resetting password..."
              : "Reset password"}
      </button>

      {stage === "otp" && (
        <div className="mt-5 text-center text-sm text-gray-500">
          Didn&apos;t receive the code?{" "}
          <button
            type="button"
            disabled={busy || seconds > 0}
            onClick={() => sendRecoveryOtp(true)}
            className={backClass}
          >
            {pending === "resend"
              ? "Sending..."
              : seconds > 0
                ? `Resend OTP (${seconds}s)`
                : "Resend OTP"}
          </button>
        </div>
      )}

      {stage === "password" && (
        <div className="mt-4 text-center">
          <button
            type="button"
            disabled={busy}
            onClick={changeEmail}
            className={backClass}
          >
            Request a new OTP
          </button>
        </div>
      )}

      <div className="mt-6 border-t border-gray-100 pt-4 text-center">
        <button
          type="button"
          disabled={busy}
          onClick={backToLogin}
          className={backClass}
        >
          <ArrowLeft size={16} /> Back to Login
        </button>
      </div>
    </form>
  );
};

// ========================================
// MAIN COMPONENT
// ========================================

const LoginAuth = ({ isOpen, onClose }) => {
  // login | register | forgot
  const [mode, setMode] = useState("login");

  // Step 1 = form, Step 2 = OTP
  const [step, setStep] = useState(1);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmedPassword, setConfirmedPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [agreed, setAgreed] = useState(false);

  const [industry_professional, setindustry_professional] = useState("");

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [otpError, setOtpError] = useState("");

  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [registrationComplete, setRegistrationComplete] = useState(false);

  const [errors, setErrors] = useState({});

  const [toast, setToast] = useState(null);

  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  const dispatch = useDispatch();

  const toastTimer = useRef(null);
  const verifyLock = useRef(false);
  const requestLock = useRef(false);
  const flowId = useRef(0);
  const completed = useRef(false);
  const closeTimer = useRef(null);
  const resendAvailableAt = useRef(0);

  const startResendCooldown = useCallback(() => {
    resendAvailableAt.current = Date.now() + 30000;
    setResendSeconds(30);
  }, []);

  useEffect(() => {
    if (!isOpen || step !== 2 || registrationComplete) return;
    const update = () =>
      setResendSeconds(
        Math.max(0, Math.ceil((resendAvailableAt.current - Date.now()) / 1000)),
      );
    update();
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, [isOpen, step, registrationComplete]);

  const otpRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  // ========================================
  // API MUTATIONS
  // ========================================

  const [login, { isLoading: isLoggingIn }] = useLoginMutation();

  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();

  const [verifyOtp, { isLoading: isVerifyingOtp }] = useVerifyOtpMutation();

  const [signup, { isLoading: isSigningUp }] = useSignupMutation();

  // ========================================
  // TOAST HANDLER
  // ========================================

  const showToast = useCallback((type, title, message) => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    setToast({ type, title, message });

    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const closeToast = () => {
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    setToast(null);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
      if (closeTimer.current) clearTimeout(closeTimer.current);
      flowId.current += 1;
    };
  }, []);

  // ========================================
  // ERROR HELPERS
  // ========================================

  const clearError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;

      const updated = { ...prev };
      delete updated[field];

      return updated;
    });
  };

  const setFieldValue = (field, setter) => (value) => {
    if (requestLock.current || verifyLock.current || completed.current) return;
    setter(value);
    clearError(field);
  };

  const getApiErrorMessage = (error, fallback) => {
    return (
      error?.data?.message ||
      error?.data?.errors?.email?.[0] ||
      error?.data?.errors?.password?.[0] ||
      error?.data?.errors?.otp?.[0] ||
      error?.message ||
      fallback
    );
  };

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {
    flowId.current += 1;
    requestLock.current = false;
    completed.current = false;
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMode("login");
    setStep(1);

    setFirstName("");
    setLastName("");
    setEmail("");

    setPassword("");
    setConfirmedPassword("");

    setShowPassword(false);
    setShowConfirmPassword(false);

    setAgreed(false);
    setindustry_professional("");

    setOtp(["", "", "", ""]);
    setOtpError("");

    setErrors({});
    setToast(null);

    setShowTerms(false);
    setShowPrivacy(false);
    setShowDisclaimer(false);

    setIsVerifying(false);
    setIsResending(false);
    setRegistrationComplete(false);
    resendAvailableAt.current = 0;
    setResendSeconds(0);

    verifyLock.current = false;
  };

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  // ========================================
  // SWITCH LOGIN / REGISTER
  // ========================================

  const switchMode = (nextMode) => {
    if (requestLock.current || verifyLock.current || completed.current) return;
    setMode(nextMode);
    setStep(1);

    setErrors({});
    setOtp(["", "", "", ""]);
    setOtpError("");

    setShowPassword(false);
    setShowConfirmPassword(false);

    verifyLock.current = false;

    if (nextMode === "login") {
      setPassword("");
      setConfirmedPassword("");
      setAgreed(false);
    } else {
      setPassword("");
      setConfirmedPassword("");
    }
  };

  // ========================================
  // LOGIN VALIDATION
  // ========================================

  const validateLogin = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      newErrors.email = "Please enter your email ID";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Please enter your password";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // REGISTER VALIDATION
  // ========================================

  const validateRegister = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const nameRegex = /^[A-Za-z\s]{2,50}$/;

    if (!firstName.trim()) {
      newErrors.firstName = "Please enter your first name";
    } else if (!nameRegex.test(firstName.trim())) {
      newErrors.firstName =
        "First name should contain only letters (minimum 2 characters)";
    }

    if (lastName.trim() && !/^[A-Za-z\s]{1,50}$/.test(lastName.trim())) {
      newErrors.lastName = "Last name should contain only letters";
    }

    if (!email.trim()) {
      newErrors.email = "Please enter your email ID";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Please enter your password";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    }

    if (!confirmedPassword) {
      newErrors.confirmedPassword = "Please confirm your password";
    } else if (password !== confirmedPassword) {
      newErrors.confirmedPassword =
        "Password and confirm password do not match";
    }

    if (!industry_professional) {
      newErrors.industry_professional =
        "Please select whether you are an industry professional";
    }

    if (!agreed) {
      newErrors.agreed = "Please accept the Terms & Conditions";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // LOGIN API
  // ========================================

  const handleLogin = async () => {
    if (
      requestLock.current ||
      verifyLock.current ||
      completed.current ||
      !validateLogin()
    )
      return;
    requestLock.current = true;
    const currentFlow = flowId.current;

    try {
      const res = await login({
        email: email.trim(),
        password,
      }).unwrap();

      if (currentFlow !== flowId.current) return;
      assertLoginApproved(res);
      assertApiSuccess(res, "Login failed.");

      // OTP challenge is not an authenticated session, even if the
      // challenge response contains a temporary token.
      if (isOtpRequired(res)) {
        setOtp(["", "", "", ""]);
        setOtpError("");
        startResendCooldown();
        setStep(2);
        showToast(
          "success",
          "OTP Sent!",
          res?.message ||
            res?.data?.message ||
            "Please check your email for the OTP.",
        );
        setTimeout(() => otpRefs[0].current?.focus(), 200);
        return;
      }

      // Only a final, successful login response can create a session.
      const credentials = buildCredentials(res, email);
      completed.current = true;
      dispatch(setCredentials(credentials));
      setPassword("");
      showToast("success", "Login Successful!", credentials.message);
      closeTimer.current = setTimeout(() => {
        if (currentFlow === flowId.current) onClose();
      }, 1200);
    } catch (error) {
      if (currentFlow !== flowId.current) return;
      const emailError = error?.data?.errors?.email?.[0];
      const passwordError = error?.data?.errors?.password?.[0];

      if (emailError) {
        setErrors((prev) => ({
          ...prev,
          email: emailError,
        }));
      } else if (passwordError) {
        setErrors((prev) => ({
          ...prev,
          password: passwordError,
        }));
      } else {
        showToast(
          "error",
          "Login Failed",
          getApiErrorMessage(error, "Invalid email or password."),
        );
      }
    } finally {
      if (currentFlow === flowId.current) requestLock.current = false;
    }
  };

  // ========================================
  // REGISTER: SEND OTP
  // ========================================

  const handleContinue = async () => {
    if (
      requestLock.current ||
      verifyLock.current ||
      completed.current ||
      !validateRegister()
    )
      return;
    requestLock.current = true;
    const currentFlow = flowId.current;

    try {
      const res = await sendOtp({
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        industry_professional,
      }).unwrap();

      if (currentFlow !== flowId.current) return;
      assertApiSuccess(res, "Failed to send OTP.");
      // Email stays in component state. No Redux authentication writes.

      setOtp(["", "", "", ""]);
      setOtpError("");

      startResendCooldown();
      setStep(2);

      showToast(
        "success",
        "OTP Sent!",
        res?.message ||
          res?.data?.message ||
          "Please check your email for the OTP.",
      );

      setTimeout(() => {
        otpRefs[0].current?.focus();
      }, 200);
    } catch (error) {
      if (currentFlow !== flowId.current) return;
      const emailError = error?.data?.errors?.email?.[0];

      if (emailError) {
        setErrors((prev) => ({
          ...prev,
          email: emailError,
        }));
      } else {
        showToast(
          "error",
          "Failed to Send OTP",
          getApiErrorMessage(error, "Please check your email address."),
        );
      }
    } finally {
      if (currentFlow === flowId.current) requestLock.current = false;
    }
  };

  // ========================================
  // RESEND OTP (reuse existing API mutations)
  // ========================================

  const handleResendOtp = async () => {
    if (
      !isOpen ||
      step !== 2 ||
      requestLock.current ||
      verifyLock.current ||
      completed.current ||
      Date.now() < resendAvailableAt.current
    )
      return;

    requestLock.current = true;
    const currentFlow = flowId.current;
    setIsResending(true);
    setOtp(["", "", "", ""]);
    setOtpError("");

    try {
      const res =
        mode === "register"
          ? await sendOtp({
              email: email.trim(),
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              industry_professional,
            }).unwrap()
          : await login({ email: email.trim(), password }).unwrap();

      if (currentFlow !== flowId.current) return;
      if (mode === "login") assertLoginApproved(res);
      assertApiSuccess(res, "Failed to resend OTP.");
      // Login resend must request a fresh OTP challenge, never create a session.
      if (mode === "login" && !isOtpRequired(res)) {
        throw new Error(
          "A new OTP was not confirmed. Please go back and log in again.",
        );
      }

      startResendCooldown();
      showToast(
        "success",
        "OTP Resent!",
        res?.message ||
          res?.data?.message ||
          "A new OTP has been sent to your email.",
      );
      setTimeout(() => {
        if (currentFlow === flowId.current) otpRefs[0].current?.focus();
      }, 200);
    } catch (error) {
      if (currentFlow !== flowId.current) return;
      showToast(
        "error",
        "Failed to Resend OTP",
        getApiErrorMessage(error, "Unable to resend OTP. Please try again."),
      );
    } finally {
      if (currentFlow === flowId.current) {
        requestLock.current = false;
        setIsResending(false);
      }
    }
  };

  // ========================================
  // VERIFY OTP
  // ========================================

  const handleVerifyOtp = useCallback(async () => {
    const otpCode = otp.join("");

    if (!/^\d{4}$/.test(otpCode)) {
      setOtpError("Please enter complete 4-digit OTP");
      return;
    }

    if (
      !isOpen ||
      step !== 2 ||
      verifyLock.current ||
      requestLock.current ||
      completed.current
    )
      return;

    const currentFlow = flowId.current;
    verifyLock.current = true;
    setIsVerifying(true);
    setOtpError("");

    try {
      // ====================================
      // REGISTER OTP FLOW
      // ====================================

      if (mode === "register") {
        // STEP 1: VERIFY OTP

        const verificationResponse = await verifyOtp({
          email: email.trim(),
          otp: otpCode,
          firstName,
          lastName,
          industry_professional,
        }).unwrap();

        if (currentFlow !== flowId.current) return;
        assertApiSuccess(verificationResponse, "OTP verification failed.");

        // STEP 2: OTP VERIFIED
        // NOW CALL SIGNUP API

        const signupResponse = await signup({
          email: email.trim(),
          password,
          confirmed_password: confirmedPassword,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          industry_professional,
        }).unwrap();

        if (currentFlow !== flowId.current) return;
        assertApiSuccess(signupResponse, "Registration failed.");

        // IMPORTANT:
        // Do not call setCredentials here.
        // Do not automatically login after registration.

        // STEP 3: REGISTRATION SUCCESS. Pending approval is not an error.
        // Show green confirmation and close the modal. No Redux auth writes.
        completed.current = true;
        setRegistrationComplete(true);
        setPassword("");
        setConfirmedPassword("");
        setOtp(["", "", "", ""]);
        setOtpError("");
        setErrors({});

        showToast(
          "success",
          "Registration Successful!",
          signupResponse?.message ||
            signupResponse?.data?.message ||
            "Your account has been created successfully. Please login after approval.",
        );

        // Keep the confirmation visible briefly even if the parent unmounts us.
        closeTimer.current = setTimeout(() => {
          if (currentFlow === flowId.current) onClose();
        }, 2000);

        return;
      }

      // ====================================
      // LOGIN OTP FLOW
      // ====================================

      const verifyResponse = await verifyOtp({
        email: email.trim(),
        otp: otpCode,
      }).unwrap();

      if (currentFlow !== flowId.current) return;
      // Do not reuse a token from the original login challenge.
      // This OTP response itself must contain the final access token.
      const credentials = buildCredentials(verifyResponse, email);
      if (isOtpRequired(verifyResponse)) {
        throw new Error("Login verification is not complete.");
      }
      completed.current = true;
      dispatch(setCredentials(credentials));
      setOtp(["", "", "", ""]);
      setPassword("");
      showToast("success", "Login Successful!", credentials.message);
      closeTimer.current = setTimeout(() => {
        if (currentFlow === flowId.current) onClose();
      }, 1200);
    } catch (error) {
      if (currentFlow !== flowId.current) return;
      // Prevent an automatic retry of the same failed/consumed OTP.
      setOtp(["", "", "", ""]);
      const otpApiError =
        error?.data?.errors?.otp?.[0] || error?.data?.errors?.code?.[0];

      if (otpApiError) {
        setOtpError(otpApiError);
      } else {
        showToast(
          "error",
          mode === "register"
            ? "Registration Failed"
            : "Login Verification Failed",
          getApiErrorMessage(
            error,
            "OTP verification failed. Please try again.",
          ),
        );
      }
    } finally {
      if (currentFlow === flowId.current) {
        verifyLock.current = false;
        setIsVerifying(false);
      }
    }
  }, [
    otp,
    email,
    mode,
    firstName,
    lastName,
    password,
    confirmedPassword,
    industry_professional,
    verifyOtp,
    signup,
    dispatch,
    onClose,
    showToast,
    isOpen,
    step,
  ]);

  // ========================================
  // OTP AUTO VERIFY
  // ========================================

  useEffect(() => {
    if (!isOpen || step !== 2) return;

    if (otp.every((digit) => digit !== "")) {
      handleVerifyOtp();
    }
  }, [otp, step, isOpen, handleVerifyOtp]);

  // ========================================
  // OTP CHANGE
  // ========================================

  const handleOtpChange = (index, value) => {
    if (
      requestLock.current ||
      verifyLock.current ||
      completed.current ||
      !/^\d*$/.test(value)
    )
      return;

    const updated = [...otp];

    updated[index] = value.slice(-1);

    setOtp(updated);
    setOtpError("");

    if (value && index < 3) {
      otpRefs[index + 1].current?.focus();
    }
  };

  // ========================================
  // OTP KEYDOWN
  // ========================================

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs[index - 1].current?.focus();
    }
  };

  // ========================================
  // OTP PASTE
  // ========================================

  const handleOtpPaste = (e) => {
    e.preventDefault();
    if (requestLock.current || verifyLock.current || completed.current) return;

    const digits = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    if (!digits.length) return;

    const updated = [...otp];

    for (let i = 0; i < digits.length; i++) {
      updated[i] = digits[i];
    }

    setOtp(updated);
    setOtpError("");

    const nextEmpty = updated.findIndex((digit) => digit === "");

    otpRefs[nextEmpty !== -1 ? nextEmpty : 3].current?.focus();
  };

  // ========================================
  // CHANGE EMAIL / BACK
  // ========================================

  const handleBackFromOtp = () => {
    if (verifyLock.current || requestLock.current || completed.current) return;
    setStep(1);
    setOtp(["", "", "", ""]);
    setOtpError("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  // ========================================
  // LEGAL POPUPS
  // ========================================

  const openLegal = (type) => (e) => {
    e.preventDefault();

    setShowDisclaimer(type === "disclaimer");
    setShowTerms(type === "terms");
    setShowPrivacy(type === "privacy");
  };

  if (!isOpen) return null;

  const verifying = isVerifyingOtp || isVerifying || isSigningUp;
  const otpBusy = verifying || isResending || completed.current;

  const linkClass = "cursor-pointer font-medium text-[#2A57C4] hover:underline";

  // ========================================
  // UI
  // ========================================

  return (
    <>
      <ToastContainer toast={toast} onClose={closeToast} />

      {/* MAIN MODAL */}

      <div className="fixed inset-0 z-[9990] flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-4">
        <div
          className={`relative flex max-h-[calc(100dvh-1.5rem)]
    w-full ${mode === "register" && step === 1 ? "max-w-6xl" : "max-w-4xl"}
    overflow-hidden rounded-3xl bg-white shadow-2xl
    sm:max-h-[calc(100dvh-2rem)]`}
        >
          {/* LEFT IMAGE PANEL */}

          <div className="relative hidden w-1/2 md:block">
            <img
              src="/arbutus-web/assets/Home/login.png"
              alt="Business meeting"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0f2a6b]/90 via-[#0f2a6b]/30 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
              <h3 className="mb-2 text-2xl font-semibold leading-snug">
                Smarter alternative investment insights
              </h3>

              <p className="max-w-sm text-sm leading-6 text-white/80">
                AltDB is currently only available to registered wealth
                management and head office professionals.
                <br />
                Account approvals are at the full discretion of the AltDB site
                owner.
              </p>
            </div>
          </div>

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={handleClose}
            className="absolute right-3 top-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-gray-500 transition hover:bg-gray-100 hover:text-black"
            aria-label="Close"
          >
            <X size={20} />
          </button>

          {/* RIGHT FORM PANEL */}

          <div className="flex min-h-0 w-full flex-col overflow-y-auto md:w-1/2">
            <div className="my-auto w-full px-5 py-5 sm:px-8 sm:py-6">
              {/* ================================= */}
              {/* LOGIN FORM */}
              {/* ================================= */}

              {mode === "login" && step === 1 && (
                <>
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2A57C4]/10 text-[#2A57C4]">
                    <UserRound size={27} />
                  </div>

                  <h2 className="mb-1 pr-8 text-2xl font-semibold text-gray-900">
                    Welcome Back!
                  </h2>

                  <p className="mb-7 text-sm text-gray-500">
                    Login to your account and explore AltDB&apos;s data, tools
                    and research.
                  </p>

                  {/* EMAIL */}

                  <div className="mb-4">
                    <Field label="Email ID" required error={errors.email}>
                      <div className="relative">
                        <Mail
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          type="email"
                          value={email}
                          onChange={(e) =>
                            setFieldValue("email", setEmail)(e.target.value)
                          }
                          placeholder="you@company.com"
                          className={getInputClass(errors.email, "pl-10")}
                        />
                      </div>
                    </Field>
                  </div>

                  {/* PASSWORD */}

                  <div className="mb-5">
                    <Field label="Password" required error={errors.password}>
                      <div className="relative">
                        <Lock
                          size={17}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) =>
                            setFieldValue(
                              "password",
                              setPassword,
                            )(e.target.value)
                          }
                          placeholder="Enter your password"
                          className={getInputClass(
                            errors.password,
                            "pl-10 pr-11",
                          )}
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-700"
                        >
                          {showPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </Field>
                  </div>

                  {/* FORGOT PASSWORD — stays inside this modal */}
                  <div className="mb-5 flex justify-end">
                    <button
                      type="button"
                      disabled={isLoggingIn || completed.current}
                      onClick={() => switchMode("forgot")}
                      className={`${linkClass} text-sm disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      Forgot password?
                    </button>
                  </div>

                  {/* LOGIN BUTTON */}

                  <button
                    type="button"
                    onClick={handleLogin}
                    disabled={isLoggingIn || completed.current}
                    className={`${primaryBtn} mb-5`}
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      "Login"
                    )}
                  </button>

                  {/* CREATE ACCOUNT */}

                  <div className="border-t border-gray-100 pt-5 text-center">
                    <p className="text-sm text-gray-500">
                      Don&apos;t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("register")}
                        className={linkClass}
                      >
                        Create Account
                      </button>
                    </p>
                  </div>
                </>
              )}

              {/* ================================= */}
              {/* FORGOT PASSWORD FORM */}
              {mode === "forgot" && (
                <ForgotPasswordFlow
                  initialEmail={email}
                  showToast={showToast}
                  onBackToLogin={(recoveredEmail) => {
                    setEmail(recoveredEmail);
                    switchMode("login");
                  }}
                />
              )}

              {/* REGISTER FORM */}
              {/* ================================= */}

              {mode === "register" && step === 1 && (
                <>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-1.5 w-10 rounded-full bg-[#2A57C4]" />

                    <span className="h-1.5 w-10 rounded-full bg-gray-200" />

                    <span className="ml-2 text-xs text-gray-500">
                      Step 1 of 2
                    </span>
                  </div>

                  <h2 className="mb-1 pr-8 text-xl font-semibold text-gray-900 sm:text-2xl">
                    Get access to freemium features
                  </h2>

                  <p className="mb-4 text-sm text-gray-500">
                    Share a few details and we&apos;ll send a one-time code to
                    your email.
                  </p>

                  {/* FIRST NAME + LAST NAME */}

                  <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="First name" required error={errors.firstName}>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) =>
                          setFieldValue(
                            "firstName",
                            setFirstName,
                          )(e.target.value)
                        }
                        placeholder="Enter first name"
                        className={getInputClass(errors.firstName)}
                      />
                    </Field>

                    <Field label="Last name" error={errors.lastName}>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) =>
                          setFieldValue("lastName", setLastName)(e.target.value)
                        }
                        placeholder="Enter last name"
                        className={getInputClass(errors.lastName)}
                      />
                    </Field>
                  </div>

                  {/* EMAIL */}

                  <div className="mb-3">
                    <Field label="Email ID" required error={errors.email}>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) =>
                          setFieldValue("email", setEmail)(e.target.value)
                        }
                        placeholder="you@company.com"
                        className={getInputClass(errors.email)}
                      />
                    </Field>
                  </div>

                  {/* PASSWORD */}

                  <div className="mb-3 space-y-3">
                    <Field label="Password" required error={errors.password}>
                      <PasswordInput
                        value={password}
                        onChange={(value) => {
                          if (
                            requestLock.current ||
                            verifyLock.current ||
                            completed.current
                          )
                            return;
                          setPassword(value);
                          clearError("password");

                          if (confirmedPassword) {
                            clearError("confirmedPassword");
                          }
                        }}
                        placeholder="Enter password"
                        show={showPassword}
                        onToggle={() => setShowPassword(!showPassword)}
                        error={errors.password}
                      />
                    </Field>

                    <Field
                      label="Confirm Password"
                      required
                      error={errors.confirmedPassword}
                    >
                      <PasswordInput
                        value={confirmedPassword}
                        onChange={(value) => {
                          if (
                            requestLock.current ||
                            verifyLock.current ||
                            completed.current
                          )
                            return;
                          setConfirmedPassword(value);
                          clearError("confirmedPassword");
                        }}
                        placeholder="Confirm password"
                        show={showConfirmPassword}
                        onToggle={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        error={errors.confirmedPassword}
                      />
                    </Field>
                  </div>

                  {/* INDUSTRY PROFESSIONAL */}

                  <div className="mb-3">
                    <Field
                      label="Are you an industry professional?"
                      required
                      error={errors.industry_professional}
                    >
                      <CustomSelect
                        value={industry_professional}
                        onChange={(value) =>
                          setFieldValue(
                            "industry_professional",
                            setindustry_professional,
                          )(value)
                        }
                        options={industryOptions}
                        placeholder="Select an option"
                        ariaLabel="Are you an industry professional?"
                        error={errors.industry_professional}
                      />
                    </Field>
                  </div>

                  {/* TERMS AND CONDITIONS */}

                  <div className="mb-4">
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl p-2.5 transition ${
                        errors.agreed
                          ? "border border-red-300 bg-red-50"
                          : "bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => {
                          if (
                            requestLock.current ||
                            verifyLock.current ||
                            completed.current
                          )
                            return;
                          setAgreed(e.target.checked);
                          clearError("agreed");
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#2A57C4]"
                      />

                      <span className="text-xs leading-5 text-gray-600">
                        I have read and agree to the AltDB{" "}
                        <button
                          type="button"
                          onClick={openLegal("disclaimer")}
                          className={linkClass}
                        >
                          Disclaimer
                        </button>
                        ,{" "}
                        <button
                          type="button"
                          onClick={openLegal("terms")}
                          className={linkClass}
                        >
                          Terms and Conditions
                        </button>{" "}
                        &amp;{" "}
                        <button
                          type="button"
                          onClick={openLegal("privacy")}
                          className={linkClass}
                        >
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>

                    {errors.agreed && (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600">
                        <AlertCircle size={13} className="shrink-0" />
                        {errors.agreed}
                      </p>
                    )}
                  </div>

                  {/* CONTINUE */}

                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={isSendingOtp || isSigningUp}
                    className={primaryBtn}
                  >
                    {isSendingOtp ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      "Continue"
                    )}
                  </button>

                  {/* LOGIN LINK */}

                  <div className="mt-5 border-t border-gray-100 pt-4 text-center">
                    <p className="text-sm text-gray-500">
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => switchMode("login")}
                        className={linkClass}
                      >
                        Login
                      </button>
                    </p>
                  </div>
                </>
              )}

              {/* ================================= */}
              {/* OTP VERIFICATION */}
              {/* ================================= */}

              {registrationComplete && (
                <div className="py-8 text-center" role="status">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                    <CheckCircle2 size={34} />
                  </div>
                  <h2 className="mb-2 text-2xl font-semibold text-green-700">
                    Registration Successful!
                  </h2>
                  <p className="mb-5 text-sm leading-6 text-gray-600">
                    {toast?.message ||
                      "Your account has been created successfully."}
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className={primaryBtn}
                  >
                    Close
                  </button>
                </div>
              )}

              {step === 2 && !registrationComplete && (
                <>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="h-1.5 w-10 rounded-full bg-[#2A57C4]" />

                    <span className="h-1.5 w-10 rounded-full bg-[#2A57C4]" />

                    <span className="ml-2 text-xs text-gray-500">
                      Step 2 of 2
                    </span>
                  </div>

                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2A57C4]/10 text-[#2A57C4]">
                    <ShieldCheck size={28} />
                  </div>

                  <h2 className="mb-1 pr-8 text-2xl font-semibold text-gray-900">
                    Verify your email
                  </h2>

                  <p className="mb-6 text-sm text-gray-500">
                    We&apos;ve sent a 4-digit OTP to{" "}
                    <strong className="break-all font-semibold text-gray-800">
                      {email}
                    </strong>
                  </p>

                  {/* OTP INPUTS */}

                  <div className="mb-6">
                    <label className={`${labelBase} text-center`}>
                      Enter OTP
                      <span className="ml-0.5 text-red-500">*</span>
                    </label>

                    <div
                      className="flex justify-center gap-3"
                      onPaste={handleOtpPaste}
                    >
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          ref={otpRefs[index]}
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={1}
                          value={digit}
                          disabled={otpBusy}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className={`h-14 w-14 rounded-xl border-2 text-center text-2xl font-semibold text-gray-900 outline-none transition focus:ring-4 sm:h-16 sm:w-16 ${
                            otpError
                              ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-red-500/10"
                              : digit
                                ? "border-[#2A57C4] bg-[#2A57C4]/5 focus:border-[#2A57C4] focus:ring-[#2A57C4]/15"
                                : "border-gray-300 bg-gray-50/60 focus:border-[#2A57C4] focus:ring-[#2A57C4]/15"
                          }`}
                        />
                      ))}
                    </div>

                    {otpError && (
                      <p className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-red-600">
                        <AlertCircle size={13} />
                        {otpError}
                      </p>
                    )}

                    <p className="mt-3 text-center text-xs text-gray-500">
                      You can copy and paste the OTP directly
                    </p>
                  </div>

                  {/* VERIFY BUTTON */}

                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={otpBusy}
                    className={`${primaryBtn} mb-4`}
                  >
                    {verifying ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />

                        {mode === "register" && isSigningUp
                          ? "Creating Account..."
                          : "Verifying OTP..."}
                      </>
                    ) : (
                      "Verify OTP"
                    )}
                  </button>

                  {/* RESEND OTP */}
                  <div className="mb-4 text-center text-sm text-gray-500">
                    Didn&apos;t receive the OTP?{" "}
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={otpBusy || resendSeconds > 0}
                      className={`${linkClass} inline-flex items-center gap-1 disabled:cursor-not-allowed disabled:text-gray-400 disabled:no-underline`}
                    >
                      {isResending ? (
                        <>
                          <Loader2 size={14} className="animate-spin" />{" "}
                          Sending...
                        </>
                      ) : resendSeconds > 0 ? (
                        `Resend OTP (${resendSeconds}s)`
                      ) : (
                        "Resend OTP"
                      )}
                    </button>
                  </div>

                  {/* BACK BUTTON */}

                  <div className="text-center">
                    <button
                      type="button"
                      disabled={otpBusy}
                      onClick={handleBackFromOtp}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#2A57C4] hover:underline disabled:opacity-50"
                    >
                      <ArrowLeft size={16} />

                      {mode === "login" ? "Back to Login" : "Change email"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================================= */}
      {/* TERMS POPUP */}
      {/* ================================= */}

      {showTerms && (
        <LegalPopup onClose={() => setShowTerms(false)} label="Close Terms">
          <TremsandCondition
            isOpen={true}
            onClose={() => setShowTerms(false)}
          />
        </LegalPopup>
      )}

      {/* ================================= */}
      {/* PRIVACY POPUP */}
      {/* ================================= */}

      {showPrivacy && (
        <LegalPopup
          onClose={() => setShowPrivacy(false)}
          label="Close Privacy Policy"
        >
          <Privacypolicy isOpen={true} onClose={() => setShowPrivacy(false)} />
        </LegalPopup>
      )}

      {/* ================================= */}
      {/* DISCLAIMER POPUP */}
      {/* ================================= */}

      {showDisclaimer && (
        <LegalPopup
          onClose={() => setShowDisclaimer(false)}
          label="Close Disclaimer"
        >
          <Disclamer isOpen={true} onClose={() => setShowDisclaimer(false)} />
        </LegalPopup>
      )}

      {/* TOAST ANIMATION */}

      <style>{`
        @keyframes toastIn {
          from {
            opacity: 0;
            transform: translateX(25px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </>
  );
};

export default LoginAuth;
