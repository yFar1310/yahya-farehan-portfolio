import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Yahya Farehan — Technical Product Manager & Software Engineer";

export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "64px 78px", background: "#f7f6f2", color: "#202524", fontFamily: "sans-serif" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, letterSpacing: 4, color: "#626963", borderBottom: "1px solid #d7dad3", paddingBottom: 26 }}><span>PRODUIT. INGÉNIERIE. PERSPECTIVE.</span><span>YF.</span></div>
    <div style={{ display: "flex", fontSize: 94, letterSpacing: -5, lineHeight: 1.1, marginTop: 64 }}>Yahya Farehan.</div>
    <div style={{ display: "flex", fontSize: 34, color: "#294a63", marginTop: 22 }}>Technical Product Manager</div>
    <div style={{ display: "flex", fontSize: 22, color: "#626963", marginTop: 16 }}>Software Engineering · Data Science</div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, borderTop: "1px solid #d7dad3", paddingTop: 24, marginTop: "auto", color: "#626963" }}><span>WebTales · ENSIIE · Évry Paris-Saclay</span><span>Diplômes attendus en 2027</span></div>
  </div>, size);
}
