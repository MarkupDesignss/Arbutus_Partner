import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { postJSON, inputClass, buttonClass } from "./authUtils";

export default function ResetPasswordplan() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // OTP verify kiye bina reset page access nahi hoga.
  if (!state?.resetToken) {
    return <Navigate to="/forgot-password-plan" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await postJSON("/reset-password-plan", {
        email: state.email,
        resetToken: state.resetToken,
        password,
      });

      setDone(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="You can now log in with your new password."
        showBackLink={false}
      >
        <button
          type="button"
          onClick={() => navigate("/login-plan", { replace: true })}
          className={buttonClass}
        >
          Go to log in
        </button>
      </AuthLayout>
    );
  }

  const fields = [
    {
      id: "new-password",
      label: "New password",
      value: password,
      set: setPassword,
    },
    {
      id: "confirm-password",
      label: "Confirm new password",
      value: confirm,
      set: setConfirm,
    },
  ];

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Choose a new password with at least 8 characters."
      error={error}
    >
      <form onSubmit={handleSubmit}>
        {fields.map((field) => (
          <div key={field.id} className="mb-5">
            <label
              htmlFor={field.id}
              className="mb-2 block text-sm font-medium text-[#33475b]"
            >
              {field.label}
            </label>

            <input
              id={field.id}
              type={show ? "text" : "password"}
              value={field.value}
              onChange={(e) => {
                field.set(e.target.value);
                setError("");
              }}
              autoComplete="new-password"
              minLength={8}
              required
              className={inputClass}
            />
          </div>
        ))}

        <label className="mb-5 flex items-center gap-2 text-sm text-[#5f6f7e]">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
            className="accent-[#14b88a]"
          />
          Show passwords
        </label>

        <button
          type="submit"
          disabled={loading}
          className={buttonClass}
        >
          {loading ? "Updating…" : "Reset password"}
        </button>
      </form>
    </AuthLayout>
  );
}