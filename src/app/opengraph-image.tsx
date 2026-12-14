import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Lohit — Flutter Engineer";

// The hero, as a share card.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 120%, #0a3a78 0%, #000 60%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, color: "#a1a1a6" }}>Flutter Architect &amp; Mobile Engineer</div>
        <div style={{ display: "flex", fontSize: 190, fontWeight: 700, letterSpacing: -10, lineHeight: 1.05 }}>
          Lohit<span style={{ color: "#2997ff" }}>.</span>
        </div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 10 }}>Payments &amp; hospitality apps that have to work.</div>
      </div>
    ),
    { ...size },
  );
}
