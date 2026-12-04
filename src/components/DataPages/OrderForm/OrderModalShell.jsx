import ThemeToggle from "../../ui/sidebar/ThemeToggle";

// Overlay + kotak modal + header + footer (BATAL / SIMPAN).
// Nilai style yang beda antara Add & Edit dikirim lewat props.
const OrderModalShell = ({
  C,
  title,
  accent,
  overlayBg,
  zIndex,
  maxWidth,
  boxShadow,
  headerBg,
  submitLabel,
  loading,
  onClose,
  onSubmit,
  children,
}) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: overlayBg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex,
    }}
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <div
      onKeyDown={(e) => e.key === "Enter" && onSubmit()}
      style={{
        background: C.modalBg,
        border: `1px solid ${C.border}`,
        boxShadow,
        width: "calc(100% - 2rem)",
        maxWidth,
        maxHeight: "90dvh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <div
        style={{
          borderBottom: `1px solid ${C.border}`,
          padding: "0.75rem 1.25rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: headerBg,
        }}
      >
        <span
          style={{
            fontSize: "0.68rem",
            fontWeight: 900,
            letterSpacing: "3px",
            color: accent,
            fontFamily: "'Courier New', monospace",
          }}
        >
          {title}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ThemeToggle iconOnly />
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontWeight: 900,
              fontSize: "1rem",
              color: C.muted,
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        style={{
          overflowY: "auto",
          padding: "1.25rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        {children}
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: `1px solid ${C.border}`,
          padding: "0.875rem 1.25rem",
          display: "flex",
          gap: "0.75rem",
          justifyContent: "flex-end",
          background: C.modalFooterBg,
        }}
      >
        <button
          onClick={onClose}
          style={{
            background: "transparent",
            border: `1px solid ${C.border}`,
            color: C.muted,
            padding: "0.5rem 1.25rem",
            fontWeight: 900,
            fontSize: "0.78rem",
            cursor: "pointer",
            fontFamily: "'Courier New', monospace",
            letterSpacing: "1.5px",
          }}
        >
          BATAL
        </button>
        <button
          onClick={onSubmit}
          disabled={loading}
          style={{
            background: loading ? "transparent" : accent,
            border: `1px solid ${loading ? C.muted : accent}`,
            color: loading ? C.muted : "#000",
            padding: "0.5rem 1.5rem",
            fontWeight: 900,
            fontSize: "0.78rem",
            cursor: loading ? "not-allowed" : "pointer",
            fontFamily: "'Courier New', monospace",
            letterSpacing: "1.5px",
            boxShadow: loading ? "none" : `0 0 16px ${accent}50`,
          }}
        >
          {loading ? "..." : submitLabel}
        </button>
      </div>
    </div>
  </div>
);

export default OrderModalShell;
