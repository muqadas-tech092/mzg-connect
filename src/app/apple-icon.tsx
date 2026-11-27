import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#3A0F1E", color: "#F2B134", fontSize: 84, fontWeight: 700 }}>
        MZG
      </div>
    ),
    size,
  );
}
