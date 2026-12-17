import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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

const Field = ({ id, label, icon, type, action, ...props }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#33475b]"
        >
          {label}
        </label>

        {action}
      </div>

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
            aria-label={`${visible ? "Hide" : "Show"} password`}
            className="rounded text-xs font-semibold text-[#0d7f61] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#14b88a]"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
};

export default function Loginplan() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    // Connect your login API here.
    console.log("Login details:", { email });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to your Arbutus account"
      footer={
        <>
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup-plan")}
            className="font-semibold cursor-pointer text-[#0d7f61] hover:underline"
          >
            Create one
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="login-email"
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
          id="login-password"
          label="Password"
          icon={<LockIcon />}
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          action={
            <button
              type="button"
              onClick={() => navigate("/forgot-password-plan")}
              className="text-sm font-medium text-[#0d7f61] hover:underline"
            >
              Forgot password?
            </button>
          }
        />

        <button
          type="submit"
          className="mt-1 h-14 w-full  cursor-pointer rounded-xl bg-[#20c99a] font-semibold text-[#0f2a44] shadow-lg shadow-[#20c99a]/25 transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2a44]"
        >
          Log in
        </button>
      </form>
    </AuthLayout>
  );
}