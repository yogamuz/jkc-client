import CircuitBg from "../ui/CircuitBg";
import CornerGlow from "../ui/CornerGlow";
import { useTheme } from "../../context/ThemeContext";
import usePageMeta from "../../hooks/usePageMeta";
import usePreviewFrame from "../../hooks/usePreviewFrame";
import PublicLogo from "./PublicLogo";
import PublicNav from "./PublicNav";

// Kerangka halaman publik sederhana: logo, judul, isi, menu. Tampilannya mengikuti halaman price list.
const PublicPageLayout = ({ meta, heading, intro, children }) => {
  const isLight = useTheme().theme === "light";
  const contentRef = usePreviewFrame();
  usePageMeta(meta);

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        background: isLight ? "#FFF7F0" : "#0D0D0D",
        color: isLight ? "#1a1a1a" : "#E8E8E8",
        fontFamily: "'Courier New', Courier, monospace",
        overflow: "hidden",
      }}
    >
      <CircuitBg />
      <CornerGlow />
      <main ref={contentRef} style={{ position: "relative", zIndex: 1, maxWidth: "560px", margin: "0 auto", padding: "3rem 1.5rem 4rem" }}>
        <PublicLogo />
        <h1 style={{ margin: 0, textAlign: "center", fontSize: "clamp(1.4rem, 6vw, 2rem)", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1.1, textTransform: "uppercase" }}>
          {heading}
        </h1>
        <p style={{ margin: "1rem auto 2rem", maxWidth: "440px", textAlign: "center", fontSize: "0.8rem", lineHeight: 1.6, color: isLight ? "#0b7285" : "#00E5FF" }}>
          {intro}
        </p>
        {children}
        <PublicNav />
      </main>
    </div>
  );
};

export default PublicPageLayout;
