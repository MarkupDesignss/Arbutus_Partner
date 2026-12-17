import React from "react";

export default function AuthBrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#0f2a44] p-14 text-white lg:flex lg:flex-col lg:justify-between">
      {/* Background circles */}
      <svg
        aria-hidden="true"
        className="absolute -bottom-40 -right-40 h-[620px] w-[620px] text-[#20c99a]"
        viewBox="0 0 600 600"
        fill="none"
        stroke="currentColor"
      >
        {[80, 140, 200, 260, 299].map((r, i) => (
          <circle
            key={r}
            cx="300"
            cy="300"
            r={r}
            strokeOpacity={0.45 - i * 0.07}
          />
        ))}
      </svg>

      {/* Brand */}
      <p className="relative text-2xl font-bold tracking-tight">
        Arbutus
      </p>

      {/* Main content */}
      <div className="relative max-w-md">
        <h2 className="text-4xl font-semibold leading-tight">
          Alternative investments, for wealth professionals.
        </h2>

        <p className="mt-5 leading-relaxed text-[#b8c8d8]">
          A private platform for registered wealth management and head office
          teams.
        </p>
      </div>

      {/* Footer */}
      <p className="relative text-sm text-[#8fa5ba]">
        Obsiido Alternative Investments Inc.
      </p>
    </aside>
  );
}