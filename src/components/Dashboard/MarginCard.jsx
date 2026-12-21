import { glow, fmtRp } from "./dashboard.utils";

const MarginCard = ({ C, theme, activeSeason, summary }) => (
  <div
    style={{
      background: C.panel2,
      border: `1px solid ${C.border}`,
      padding: "1.1rem 1.25rem",
    }}
  >
    <div
      style={{
        fontSize: "0.55rem",
        fontWeight: 900,
        letterSpacing: "2.5px",
        color: C.green,
        fontFamily: "'Courier New', monospace",
        marginBottom: "0.75rem",
      }}
    >
      MARGIN SEASON INI
    </div>
    {activeSeason && summary && summary.totalOmset > 0 ? (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "8px",
        }}
      >
        {[
          {
            label: "OMSET",
            value: summary.totalOmset,
            color: C.cyan,
          },
          {
            label: "GAJI WORKER",
            value: summary.totalGajiWorker,
            color: C.magenta,
          },
          {
            label: "PROFIT",
            value: summary.profitBersih,
            color: C.green,
          },
        ].map((row) => (
          <div key={row.label}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <span
                style={{
                  fontSize: "0.58rem",
                  fontFamily: "monospace",
                  color: C.muted,
                  letterSpacing: "1px",
                }}
              >
                {row.label}
              </span>
              <span
                style={{
                  fontSize: "0.58rem",
                  fontFamily: "monospace",
                  color: row.color,
                }}
              >
                {((row.value / summary.totalOmset) * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ background: C.trackBg, height: "8px" }}>
              <div
                style={{
                  height: "100%",
                  width: `${(row.value / summary.totalOmset) * 100}%`,
                  background: row.color,
                  boxShadow: glow(theme, `0 0 4px ${row.color}40`),
                  transition: "width 0.4s ease",
                }}
              />
            </div>
            <div
              style={{
                fontSize: "0.6rem",
                fontFamily: "monospace",
                color: row.color,
                marginTop: "1px",
              }}
            >
              {fmtRp(row.value)}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <div
        style={{
          color: C.muted,
          fontFamily: "monospace",
          fontSize: "0.65rem",
          letterSpacing: "2px",
          padding: "1.5rem 0",
          textAlign: "center",
        }}
      >
        {activeSeason ? "NO DATA" : "PILIH SEASON"}
      </div>
    )}
  </div>
);

export default MarginCard;
