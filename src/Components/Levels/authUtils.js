const API_BASE = "/api/auth";

export async function postJSON(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data.message || "Something went wrong. Please try again."
    );
  }

  return data;
}

export const inputClass =
  "h-14 w-full rounded-xl border border-[#d6dee6] bg-white px-4 text-[#10273f] outline-none transition focus:border-[#14b88a] focus:ring-4 focus:ring-[#20c99a]/15";

export const buttonClass =
  "h-14 w-full rounded-xl bg-[#20c99a] font-semibold text-[#0f2a44] shadow-lg shadow-[#20c99a]/25 transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60";

export const linkClass =
  "font-semibold text-[#0d7f61] hover:underline disabled:opacity-60 disabled:no-underline";

export const EMPTY_OTP = Array(6).fill("");