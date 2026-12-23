import { useId } from "react";
import { useSidebarColors } from "./SidebarTokens";
import { setLanguage, useLanguage } from "../../../i18n/language";

// Bendera SVG (emoji bendera tidak tampil di Windows)
const FlagID = () => (
  <svg viewBox="0 0 3 2" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
    <rect width="3" height="1" fill="#CE1126" />
    <rect y="1" width="3" height="1" fill="#FFFFFF" />
  </svg>
);

const FlagEN = () => {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 30" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <clipPath id={`${id}s`}><path d="M0,0 v30 h60 v-30 z" /></clipPath>
      <clipPath id={`${id}t`}><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath>
      <g clipPath={`url(#${id}s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
};

// Ganti bahasa dashboard (di header): satu tombol seperti ThemeToggle, bendera = bahasa yang dipakai.
// data-i18n-skip: label tombol ini tidak ikut diterjemahkan.
const LanguageToggle = () => {
  const C = useSidebarColors();
  const isEn = useLanguage() === "en";
  const label = isEn ? "Ganti ke Bahasa Indonesia" : "Switch to English";

  return (
    <button
      type="button"
      onClick={() => setLanguage(isEn ? "id" : "en")}
      aria-label={label}
      title={label}
      data-i18n-skip
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "34px",
        height: "34px",
        padding: 0,
        background: "transparent",
        border: `1px solid ${C.border}`,
        borderRadius: "6px",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      <span style={{ display: "block", width: 20, height: 14, lineHeight: 0, boxShadow: "0 0 0 1px rgba(0,0,0,0.25)" }}>
        {isEn ? <FlagEN /> : <FlagID />}
      </span>
    </button>
  );
};

export default LanguageToggle;
