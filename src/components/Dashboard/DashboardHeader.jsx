import SeasonCountdown from "../SeasonCountdown";
import { glow } from "./dashboard.utils";

const DashboardHeader = ({ C, theme, activeSeason, ratesOnly }) => (
  <div style={{ marginBottom: "2rem", position: "relative", zIndex: 1 }}>
    <div
      style={{
        fontSize: "0.6rem",
        fontWeight: 700,
        letterSpacing: "4px",
        color: C.muted,
        fontFamily: "'Courier New', monospace",
        marginBottom: "4px",
      }}
    >
      {ratesOnly ? "DASHBOARD" : "OVERVIEW"}
    </div>
    <h1
      style={{
        fontSize: "clamp(2rem, 8vw, 4rem)",
        fontWeight: 900,
        color: C.text,
        margin: 0,
        letterSpacing: "-3px",
        textTransform: "uppercase",
        fontFamily: "'Courier New', monospace",
        lineHeight: 0.9,
      }}
    >
      {ratesOnly ? "Rate Harga" : "Dashboard"}
    </h1>
    <div
      style={{
        width: "40px",
        height: "2px",
        background: C.yellow,
        marginTop: "12px",
        boxShadow: glow(theme, `0 0 10px ${C.yellow}`),
      }}
    />
    {!ratesOnly && (
      <div style={{ marginTop: "14px" }}>
        <SeasonCountdown
          startDate={activeSeason?.startDate}
          endDate={activeSeason?.endDate}
        />
      </div>
    )}
  </div>
);

export default DashboardHeader;
