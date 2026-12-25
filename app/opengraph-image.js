import { ImageResponse } from "next/og";

export const alt = "Fu Zeng · Carry — Materials Science & Photography";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Cover() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between",
      width: "100%", height: "100%", background: "#193d36", padding: 78, color: "#fffaf1" }}>
      <div style={{ fontSize: 36, letterSpacing: 5, color: "#edbc7b" }}>CARRY</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 130, letterSpacing: -5 }}>Fu Zeng</div>
        <div style={{ fontSize: 40, marginTop: 16 }}>Materials Science &amp; Photography</div>
      </div>
      <svg width="400" height="400" viewBox="0 0 64 64" style={{ position: "absolute", right: 40, top: 75 }}>
        <path d="M45 22a17 17 0 1 0 0 20" stroke="#487467" strokeWidth="7" fill="none" />
        <circle cx="47" cy="32" r="5" fill="#edbc7b" />
      </svg>
    </div>, size,
  );
}
