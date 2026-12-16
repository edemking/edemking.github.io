import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

/** Default social card (/og-image.png), generated at build time. */
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0a0a0a",
          color: "#ededed",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              background: "linear-gradient(145deg, #7C3DFD, #9A06CB)",
            }}
          />
          <div style={{ fontSize: 32, letterSpacing: 2, textTransform: "uppercase" }}>{profile.brand}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05 }}>{profile.name}</div>
          <div style={{ fontSize: 38, color: "#b9b9b9" }}>
            {`${profile.role} · ${profile.location.city}, ${profile.location.country}`}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 30,
            backgroundImage: "linear-gradient(90deg, #884dfe, #c321f9)",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          devedem.com
        </div>
      </div>
    ),
    size
  );
}
