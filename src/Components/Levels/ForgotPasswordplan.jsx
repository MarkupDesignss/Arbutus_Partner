import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import {
  postJSON,
  inputClass,
  buttonClass,
  linkClass,
  EMPTY_OTP,
} from "./authUtils";

export default function ForgotPasswordplan() {
  const navigate = useNavigate();

  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState([...EMPTY_OTP]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const boxes = useRef([]);

  useEffect(() => {
    if (!cooldown) return;

    const timer = setTimeout(() => {
      setCooldown((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  const run = async (task) => {
    setError("");
    setLoading(true);

    try {
      await task();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const sendOtp = (event) => {
    event?.preventDefault();

    run(async () => {
      await postJSON("/forgot-password", { email });

      setOtp([...EMPTY_OTP]);
      setStep("otp");
      setCooldown(30);
    });
  };

  const verifyOtp = (event) => {
    event.preventDefault();

    run(async () => {
      const { resetToken } = await postJSON("/verify-otp", {
        email,
        otp: otp.join(""),
      });

      navigate("/reset-password", {
        state: { email, resetToken },
      });
    });
  };

  // Typing, paste aur autofill support.
  const fill = (start, digits) => {
    const next = [...otp];

    digits
      .slice(0, 6 - start)
      .split("")
      .forEach((digit, index) => {
        next[start + index] = digit;
      });

    setOtp(next);

    const nextIndex = Math.min(start + digits.length, 5);
    boxes.current[nextIndex]?.focus();
  };

  const handleChange = (index, value) => {
    let digits = value.replace(/\D/g, "");

    if (digits.length === 2 && otp[index]) {
      digits = digits.replace(otp[index], "") || otp[index];
    }

    if (digits) {
      fill(index, digits);
      return;
    }

    setOtp((prev) =>
      prev.map((digit, i) => (i === index ? "" : digit))
    );
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "");

    if (digits) {
      fill(0, digits);
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index]) {
      boxes.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft") {
      boxes.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight") {
      boxes.current[index + 1]?.focus();
    }
  };

  if (step === "email") {
    return (
      <AuthLayout
        title="Forgot password?"
        subtitle="Enter your email and we'll send you a 6-digit code."
        error={error}
      >
        <form onSubmit={sendOtp}>
          <label
            htmlFor="forgot-email"
            className="mb-2 block text-sm font-medium text-[#33475b]"
          >
            Email
          </label>

          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${inputClass} mb-5`}
          />

          <button
            type="submit"
            disabled={loading}
            className={buttonClass}
          >
            {loading ? "Sending…" : "Send code"}
          </button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Verify code"
      subtitle={`If an account exists for ${email}, we've sent it a 6-digit code.`}
      error={error}
    >
      <form onSubmit={verifyOtp}>
        <div className="mb-6 grid grid-cols-6 gap-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (boxes.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoFocus={index === 0}
              aria-label={`Digit ${index + 1}`}
              className={`${inputClass} min-w-0 !px-0 text-center text-xl font-semibold`}
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || otp.join("").length < 6}
          className={buttonClass}
        >
          {loading ? "Please wait…" : "Verify code"}
        </button>
      </form>

      <div className="mt-5 flex justify-between text-sm">
        <button
          type="button"
          onClick={() => {
            setStep("email");
            setError("");
          }}
          className={linkClass}
        >
          Change email
        </button>

        <button
          type="button"
          onClick={() => sendOtp()}
          disabled={loading || cooldown > 0}
          className={linkClass}
        >
          {cooldown ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </AuthLayout>
  );
}