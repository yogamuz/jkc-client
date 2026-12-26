import SlidingIndicator from "./SlidingIndicator";

// Tombol kategori; warna aktif bergeser antar tombol. joined: tombol menyatu dalam satu kotak,
// tab dengan divider: true diberi garis pembatas di kirinya.
const SlidingTabs = ({ tabs, active, onChange, label, colors, style, className, joined = false }) => {
  return (
    <nav
      aria-label={label}
      className={joined ? "jc-join jc-join-fill" : className}
      style={joined ? {
        "--jc-join-border": colors.border,
        "--jc-join-bg": colors.panel,
        ...style,
      } : {
        position: "relative",
        display: "flex",
        flexWrap: "wrap",
        gap: "4px",
        ...style,
      }}
    >
      <style>{`
        .rate-section-button:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
      `}</style>
      <SlidingIndicator color={colors.accent} radius={joined ? 0 : "6px"} />
      {tabs.map(({ key, label, divider }) => (
        <button
          key={key}
          type="button"
          className="rate-section-button"
          aria-pressed={active === key}
          onClick={() => onChange?.(key)}
          style={{
            position: "relative",
            background: divider ? `linear-gradient(${colors.border}, ${colors.border}) left / 1px 100% no-repeat` : "transparent",
            color: active === key ? "#000" : colors.text,
            border: `1px solid ${active === key ? "transparent" : colors.border}`,
            borderRadius: "6px",
            whiteSpace: "nowrap",
            padding: joined ? "6px 18px" : "4px 8px",
            fontFamily: "'Courier New', monospace",
            fontSize: "0.68rem",
            fontWeight: 900,
            letterSpacing: joined ? "2px" : "1px",
            cursor: "pointer",
          }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};

export default SlidingTabs;
