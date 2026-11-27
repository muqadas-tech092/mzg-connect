import { ImageResponse } from "next/og";

export const alt = "MZG CONNECT — Muzaffargarh's local business directory";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#3A0F1E", color: "#FBF3E4" }}>
        <div style={{ display: "flex", fontSize: 40, color: "#F2B134", letterSpacing: 8 }}>MUZAFFARGARH · PUNJAB</div>
        <div style={{ display: "flex", fontSize: 128, fontWeight: 700, marginTop: 24 }}>
          MZG&nbsp;<span style={{ color: "#F2B134" }}>CONNECT</span>
        </div>
        <div style={{ display: "flex", fontSize: 44, marginTop: 28, opacity: 0.85 }}>Your City. Your Businesses. One Connection.</div>
        <div style={{ display: "flex", width: 160, height: 6, background: "#C2571A", marginTop: 48 }} />
      </div>
    ),
    size,
  );
}
