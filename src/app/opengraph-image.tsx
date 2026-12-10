import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = "Expert Air Systems AC and home appliance service in Hyderabad";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "58px 72px", color: "#fff", background: "radial-gradient(circle at 82% 20%, #3c83d8 0, transparent 30%), linear-gradient(120deg, #071842 0%, #103c8d 65%, #081b4d 100%)", fontFamily: "Arial, sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 800 }}><span style={{ width: 46, height: 46, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, color: "#0d2f79", background: "#c7e5ff" }}>EA</span>{site.brand}</div>
        <div style={{ maxWidth: 950, display: "flex", flexDirection: "column", gap: 21 }}>
          <div style={{ display: "flex", width: "auto", padding: "12px 20px", border: "1px solid rgba(255,255,255,.3)", borderRadius: 30, color: "#d7edff", background: "rgba(255,255,255,.1)", fontSize: 20 }}>{site.area}</div>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2 }}>{site.hero.headline}</div>
          <div style={{ color: "#ff8a9a", fontSize: 70, fontWeight: 800, fontStyle: "italic", lineHeight: 1 }}>{site.hero.highlight}</div>
          <div style={{ color: "#dceaff", fontSize: 24 }}>{site.hero.description}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#dceaff", fontSize: 23 }}><span style={{ width: 12, height: 12, borderRadius: 50, background: "#56ddfc" }} />{site.phone}<span style={{ marginLeft: 25, color: "#f6c743" }}>Rating {site.hero.rating}</span></div>
      </div>
    ),
    size,
  );
}
