import { RefreshCw } from "lucide-react";
import { glow } from "../../constants/dataPage.constants";
import SeasonSelector from "./SeasonSelector";
import SlidingIndicator from "../ui/SlidingIndicator";

const AnalyticsHeader = ({
  C,
  theme,
  selectedSeason,
  seasons,
  selectedSeasonId,
  handleSeasonChange,
  tab,
  setTab,
  refresh,
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "space-between",
      marginBottom: "1.75rem",
      flexWrap: "wrap",
      gap: "1rem",
      position: "relative",
      zIndex: 2,
      overflow: "visible",
    }}
  >
    <div>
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
        ANALYTICS
      </div>
      <h1
        style={{
          fontSize: "clamp(2rem, 8vw, 4rem)",
          fontWeight: 900,
          color: C.cyan,
          margin: 0,
          letterSpacing: "-2px",
          textTransform: "uppercase",
          fontFamily: "'Courier New', monospace",
          lineHeight: 0.9,
          textShadow: glow(theme, `0 0 40px ${C.cyan}60`),
        }}
      >
        {selectedSeason?.name || "—"}
      </h1>
      <div
        style={{
          fontSize: "0.78rem",
          color: C.mutedAlt,
          fontFamily: "monospace",
          marginTop: "8px",
          fontWeight: 600,
          letterSpacing: "1px",
        }}
      >
        {selectedSeason?.label}
      </div>
      <div
        style={{
          width: "40px",
          height: "2px",
          background: C.cyan,
          marginTop: "10px",
          boxShadow: glow(theme, `0 0 10px ${C.cyan}`),
        }}
      />
    </div>

    {/* Controls */}
    <div
      style={{
        display: "flex",
        gap: "0.5rem",
        alignItems: "center",
        flexWrap: "wrap",
      }}
    >
      {seasons.length > 1 && (
        <SeasonSelector
          seasons={seasons}
          selectedId={selectedSeasonId}
          onChange={handleSeasonChange}
        />
      )}

      <div className="jc-join" style={{ "--jc-join-border": C.border }}>
        <SlidingIndicator color={C.cyan} />
        {["overview", "workers"].map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            style={{
              background: "transparent",
              border: `1px solid ${tab === t ? C.cyan : C.border}`,
              color: tab === t ? "#000" : C.muted,
              padding: "6px 16px",
              fontSize: "0.65rem",
              fontWeight: 900,
              letterSpacing: "1.5px",
              cursor: "pointer",
              fontFamily: "'Courier New', monospace",
              boxShadow: tab === t ? glow(theme, `0 0 10px ${C.cyan}40`) : "none",
            }}
          >
            {t.toUpperCase()}
          </button>
        ))}

        <button
          onClick={refresh}
          style={{
            background: "transparent",
            border: `1px solid ${C.border}`,
            color: C.text,
            padding: "6px 14px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontWeight: 700,
            fontSize: "0.7rem",
            letterSpacing: "2px",
            fontFamily: "'Courier New', monospace",
          }}
        >
          <RefreshCw size={13} strokeWidth={2} /> REFRESH
        </button>
      </div>
    </div>
  </div>
);

export default AnalyticsHeader;
