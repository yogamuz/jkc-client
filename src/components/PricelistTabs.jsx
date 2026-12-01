import { useTheme } from "../context/ThemeContext";

const mono = { fontFamily: "'Courier New', Courier, monospace" };

// Sub menu halaman list harga: RANK & GENDONG | JOKI RISING
// Hanya ganti state di halaman, tidak pindah URL
const PricelistTabs = ({ active = "rank", onChange }) => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const accent = isLight ? "#B8860B" : "#FFE600";
  const cardBg = isLight ? "#ffffff" : "#141414";
  const muted = isLight ? "#8a7a6a" : "#888";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";

  const tabs = [
    { key: "rank", label: "RANK & GENDONG" },
    { key: "rising", label: "JOKI RISING" },
  ];

  return (
    <div
      style={{
        display: "flex",
        gap: "0.5rem",
        margin: "0 auto 1.75rem",
        maxWidth: "420px",
      }}
    >
      {tabs.map((t) => {
        const on = t.key === active;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onChange?.(t.key)}
            aria-pressed={on}
            style={{
              ...mono,
              flex: "1 1 0",
              minWidth: 0,
              textAlign: "center",
              cursor: "pointer",
              padding: "0.6rem 0.4rem",
              borderRadius: "8px",
              fontSize: "clamp(0.58rem, 2.6vw, 0.72rem)",
              fontWeight: 900,
              letterSpacing: "0.5px",
              whiteSpace: "nowrap",
              color: on ? accent : muted,
              background: on
                ? `radial-gradient(ellipse at 70% 15%, ${accent}22 0%, ${cardBg}00 60%), ${cardBg}`
                : "transparent",
              border: `1px solid ${on ? `${accent}99` : border}`,
              boxShadow: on && !isLight ? `0 0 14px ${accent}30` : "none",
              transition: "border-color 0.2s ease, color 0.2s ease",
            }}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
};

export default PricelistTabs;