import MiniVBar from "./MiniVBar";

const TrendCard = ({ C, activeSeason, trendPreview }) => (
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
        color: C.yellow,
        fontFamily: "'Courier New', monospace",
        marginBottom: "0.75rem",
      }}
    >
      TREND OMSET — 14 HARI
    </div>
    {activeSeason ? (
      <MiniVBar data={trendPreview} colorKey={C.yellow} C={C} />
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
        PILIH SEASON
      </div>
    )}
  </div>
);

export default TrendCard;
