import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Kuntamukkala Lohit Satya Sai — Flutter Engineer";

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
        <div style={{ fontSize: 30, color: "#86868b" }}>Flutter Architect &amp; Mobile Engineer</div>
        <div style={{ fontSize: 42, fontWeight: 500, color: "#a1a1a6", marginTop: 18 }}>Kuntamukkala</div>
        <div style={{ display: "flex", fontSize: 112, fontWeight: 700, letterSpacing: -5, lineHeight: 1.05 }}>
          Lohit Satya Sai<span style={{ color: "#2997ff" }}>.</span>
        </div>
        <div style={{ fontSize: 36, fontWeight: 600, marginTop: 16 }}>Payments &amp; hospitality apps that have to work.</div>
      </div>
    ),
    { ...size },
  );
}
