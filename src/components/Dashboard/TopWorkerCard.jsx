import { fmtK } from "./dashboard.utils";

const TopWorkerCard = ({ C, activeSeason, topWorkerPreview, workerMax }) => (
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
        color: C.cyan,
        fontFamily: "'Courier New', monospace",
        marginBottom: "0.75rem",
      }}
    >
      TOP WORKER — EARNED
    </div>
    {activeSeason && topWorkerPreview.length > 0 ? (
      <div
        style={{ display: "flex", flexDirection: "column", gap: "5px" }}
      >
        {topWorkerPreview.map((w, i) => (
          <div
            key={w.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
            }}
          >
            <div
              style={{
                fontSize: "0.58rem",
                fontFamily: "monospace",
                color:
                  i === 0
                    ? C.yellow
                    : i === 1
                      ? "#C0C0C0"
                      : i === 2
                        ? "#CD7F32"
                        : C.muted,
                width: "14px",
                flexShrink: 0,
                fontWeight: 900,
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                fontSize: "0.6rem",
                fontFamily: "monospace",
                color: C.muted,
                width: "72px",
                flexShrink: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {w.name}
            </div>
            <div
              style={{
                flex: 1,
                background: C.trackBg,
                height: "12px",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${(w.totalEarned / workerMax) * 100}%`,
                  background:
                    i === 0
                      ? C.yellow
                      : i === 1
                        ? "#C0C0C0"
                        : i === 2
                          ? "#CD7F32"
                          : C.muted,
                  minWidth: w.totalEarned > 0 ? "2px" : 0,
                }}
              />
            </div>
            <div
              style={{
                fontSize: "0.58rem",
                fontFamily: "monospace",
                color: C.text,
                width: "60px",
                flexShrink: 0,
                textAlign: "right",
              }}
            >
              {fmtK(w.totalEarned)}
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

export default TopWorkerCard;
