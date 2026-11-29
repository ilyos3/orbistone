import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050b18",
          borderRadius: "16px",
        }}
      >
        <svg viewBox="0 0 120 120" width="54" height="54" fill="none">
          <ellipse
            cx="60"
            cy="61"
            rx="41"
            ry="14"
            transform="rotate(-24 60 61)"
            stroke="#2563eb"
            strokeWidth="4.5"
          />
          <polygon points="60,28 38,41 60,54" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="60,28 82,41 60,54" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="38,41 38,67 60,54" fill="#94a3b8" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="38,67 60,80 60,54" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="82,41 60,54 82,67" fill="#64748b" stroke="#0f172a" strokeWidth="1.4" />
          <polygon points="82,67 60,80 60,54" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
          <path d="M 24 73 C 35 84, 63 83, 89 67" stroke="#3b82f6" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="99" cy="64" r="4.8" fill="#2563eb" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
