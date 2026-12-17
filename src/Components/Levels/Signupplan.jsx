import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";

const Icon = ({ children }) => (
  <svg
    aria-hidden="true"
    className="h-5 w-5 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const MailIcon = () => (
  <Icon>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);

const LockIcon = () => (
  <Icon>
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </Icon>
);

const Field = ({ id, label, icon, type, hint, ...props }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-[#33475b]"
      >
        {label}
      </label>

      <div className="flex h-14 items-center gap-3 rounded-xl border border-[#d6dee6] bg-white px-4 text-[#7b8a99] transition focus-within:border-[#14b88a] focus-within:ring-4 focus-within:ring-[#20c99a]/15">
        {icon}

        <input
          {...props}
          id={id}
          type={isPassword && visible ? "text" : type}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#10273f] outline-none placeholder:text-[#9aa7b4]"
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            className="rounded text-xs font-semibold text-[#0d7f61] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#14b88a]"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {hint && (
        <p className="mt-1.5 text-xs text-[#6b7a89]">
          {hint}
        </p>
      )}
    </div>
  );
};

export default function Signupplan() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Connect your registration API here.
    console.log("Registration details:", { email });
  };

  return (
    <AuthLayout
      title="Register for Arbutus"
      subtitle="Arbutus is presently only available to registered wealth management and head office professionals. Account approvals are at the discretion of Obsiido Alternative Investments Inc."
      error={error}
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login-plan"
            className="font-semibold text-[#0d7f61] hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="signup-email"
          label="Email"
          icon={<MailIcon />}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <Field
          id="signup-password"
          label="Password"
          icon={<LockIcon />}
          type="password"
          placeholder="••••••••"
          hint="Use at least 8 characters."
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          autoComplete="new-password"
          minLength={8}
          required
        />

        <Field
          id="signup-confirm-password"
          label="Confirm password"
          icon={<LockIcon />}
          type="password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setError("");
          }}
          autoComplete="new-password"
          minLength={8}
          required
        />

        <button
          type="submit"
          className="mt-1 h-14 w-full rounded-xl bg-[#20c99a] font-semibold text-[#0f2a44] shadow-lg shadow-[#20c99a]/25 transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2a44]"
        >
          Create account
        </button>
      </form>
    </AuthLayout>
  );
}