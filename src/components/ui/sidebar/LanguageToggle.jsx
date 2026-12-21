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

const OPTIONS = [
  { code: "id", label: "Bahasa Indonesia", Flag: FlagID },
  { code: "en", label: "English", Flag: FlagEN },
];

// Pilih bahasa dashboard (di header): dua tombol bendera terpisah, masing-masing
// ber-border sendiri seperti tombol tema. Aktif = berwarna, tidak aktif = abu-abu.
// data-i18n-skip: label tombol ini tidak ikut diterjemahkan.
const FLAG_W = 22;
const LanguageToggle = () => {
  const C = useSidebarColors();
  const lang = useLanguage();

  return (
    <div role="group" aria-label="Bahasa / Language" data-i18n-skip style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
      {OPTIONS.map(({ code, label, Flag }) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLanguage(code)}
            aria-pressed={active}
            aria-label={label}
            title={label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "34px",
              height: "34px",
              padding: 0,
              background: "transparent",
              border: `1px solid ${active ? C.yellow : C.border}`,
              borderRadius: "6px",
              cursor: active ? "default" : "pointer",
              lineHeight: 0,
              flexShrink: 0,
            }}
            onMouseEnter={(e) => { if (!active) e.currentTarget.style.borderColor = C.yellow; }}
            onMouseLeave={(e) => { if (!active) e.currentTarget.style.borderColor = C.border; }}
          >
            <span style={{
              display: "block",
              width: FLAG_W,
              height: Math.round(FLAG_W * 2 / 3),
              overflow: "hidden",
              boxShadow: "0 0 0 1px rgba(0,0,0,0.25)",
              filter: active ? "none" : "grayscale(1)",
              opacity: active ? 1 : 0.45,
              transition: "filter 0.15s, opacity 0.15s",
            }}>
              <Flag />
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default LanguageToggle;
