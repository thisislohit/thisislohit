import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// "L." in white and Apple blue on black, matching the nav wordmark.
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#000", borderRadius: 14 }}>
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700, color: "#f5f5f7", letterSpacing: -2 }}>
          L<span style={{ color: "#2997ff" }}>.</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
