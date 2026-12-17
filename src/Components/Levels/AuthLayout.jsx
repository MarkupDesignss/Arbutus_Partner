import React from "react";
import { useNavigate } from "react-router-dom";
import AuthBrandPanel from "./AuthBrandPanel";
import { linkClass } from "./authUtils";

export default function AuthLayout({
  title,
  subtitle,
  error,
  children,
  footer,
  showBackLink = true,
}) {
  const navigate = useNavigate();

  return (
    <main
      className="grid min-h-screen w-full bg-[#f5f8f9] text-[#263b50] lg:grid-cols-[5fr_6fr]"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');`}
      </style>

      {/* Common left section */}
      <AuthBrandPanel />

      {/* Right section */}
      <section
        className="flex items-center justify-center px-4 py-10 sm:px-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 100% 0%, rgba(32,201,154,0.14), transparent 45%), radial-gradient(#d5dfe5 1px, transparent 1px)",
          backgroundSize: "100% 100%, 24px 24px",
        }}
      >
        <div className="w-full max-w-[480px]">
          <div className="rounded-3xl border border-[#e2e9ee] bg-white p-6 shadow-xl shadow-[#0f2a44]/10 sm:p-10">
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-[#10273f] sm:text-[32px]">
              {title}
            </h1>

            {subtitle && (
              <p className="mb-7 mt-3 text-sm leading-relaxed text-[#5f6f7e]">
                {subtitle}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg bg-[#fdeeed] px-4 py-3 text-sm text-[#b3332b]"
              >
                {error}
              </p>
            )}

            {children}
          </div>

          {footer && (
            <p className="mt-6 text-center text-sm text-[#5f6f7e]">
              {footer}
            </p>
          )}

          {!footer && showBackLink && (
            <p className="mt-6 text-center text-sm">
              <button
                type="button"
                onClick={() => navigate("/login-plan")}
                className={linkClass}
              >
                Back to log in
              </button>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}