import MiniDonut from "./MiniDonut";

const StatusCard = ({ C, activeSeason, statusSlices }) => (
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
        color: C.magenta,
        fontFamily: "'Courier New', monospace",
        marginBottom: "0.75rem",
      }}
    >
      STATUS ORDER
    </div>
    {activeSeason && statusSlices.length > 0 ? (
      <MiniDonut slices={statusSlices} C={C} />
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

export default StatusCard;
