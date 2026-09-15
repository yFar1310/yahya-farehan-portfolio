import { ImageResponse } from "next/og";

// Required for `output: "export"`: forces this route to be resolved at
// build time into a static image file rather than a dynamic handler.
export const dynamic = "force-static";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yahya Farehan - Project Manager Apprentice";

/**
 * Branded share-preview image (LinkedIn/Twitter/etc link unfurls). Built
 * with plain flexbox/CSS only (no custom fonts, no external images) since
 * `next/og`'s renderer only supports a limited CSS subset and this route
 * has to resolve to a static file at build time for the GitHub Pages
 * export - no runtime font fetching available.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#0b1220",
          backgroundImage:
            "radial-gradient(circle at 12% 8%, rgba(96,165,250,0.35), transparent 40%), radial-gradient(circle at 88% 82%, rgba(45,212,191,0.25), transparent 45%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 36,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#60a5fa",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 28,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#93c5fd",
            }}
          >
            Portfolio
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 76,
            fontWeight: 700,
            color: "#f8fafc",
            lineHeight: 1.1,
          }}
        >
          Yahya Farehan
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 24,
            fontSize: 36,
            color: "#cbd5e1",
          }}
        >
          Project Manager Apprentice - ENSIIE x WebTales
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 56,
            gap: 16,
          }}
        >
          {["Project Management", "Delivery", "UCPA"].map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                padding: "10px 22px",
                borderRadius: 999,
                fontSize: 24,
                color: "#e0f2fe",
                backgroundColor: "rgba(96,165,250,0.16)",
                border: "1px solid rgba(96,165,250,0.4)",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
