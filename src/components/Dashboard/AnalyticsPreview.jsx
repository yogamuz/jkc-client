import { BarChart2, ArrowRight } from "lucide-react";
import TrendCard from "./TrendCard";
import StatusCard from "./StatusCard";
import TopWorkerCard from "./TopWorkerCard";
import MarginCard from "./MarginCard";

const AnalyticsPreview = ({
  C,
  theme,
  activeSeason,
  isOwner,
  analytics,
  summary,
  workerSummary,
  onNavigate,
}) => {
  const trendPreview = (analytics?.daily || []).slice(-14).map(({ date, omset }) => ({
    label: new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
    }),
    omset,
  }));
  const STATUS_COLORS = {
    DONE: C.green,
    PROCESS: C.cyan,
    PENDING: C.yellow,
    CANCEL: C.magenta,
  };
  const statusSlices = (analytics?.byStatus || []).map(({ label, value }) => ({
    label,
    value,
    color: STATUS_COLORS[label] || C.muted,
  }));

  /** Top 5 workers by earned */
  const topWorkerPreview = [...(workerSummary || [])]
    .sort((a, b) => b.totalEarned - a.totalEarned)
    .slice(0, 5);

  const workerMax = Math.max(...topWorkerPreview.map((w) => w.totalEarned), 1);

  return (
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* Section header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "0.75rem",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <div
          style={{
            fontSize: "0.6rem",
            fontWeight: 900,
            letterSpacing: "3px",
            color: C.cyan,
            fontFamily: "'Courier New', monospace",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <BarChart2 size={13} strokeWidth={2} />
          ANALYTICS PREVIEW — {activeSeason?.name || "NO SEASON"}
        </div>
        <button
          onClick={() => onNavigate("analytics")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            background: "transparent",
            border: `1px solid ${C.cyan}`,
            color: C.cyan,
            padding: "4px 14px",
            cursor: "pointer",
            fontSize: "0.6rem",
            fontWeight: 900,
            letterSpacing: "2px",
            fontFamily: "'Courier New', monospace",
            flexShrink: 0,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(0,229,255,0.08)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <BarChart2 size={11} strokeWidth={2} />
          VIEW FULL ANALYTICS
          <ArrowRight size={11} strokeWidth={2} />
        </button>
      </div>

      {/* Preview grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        {/* Trend 14 hari — khusus owner, pakai data price yang di-strip untuk admin */}
        {isOwner && (
          <TrendCard
            C={C}
            activeSeason={activeSeason}
            trendPreview={trendPreview}
          />
        )}

        {/* Status order */}
        <StatusCard
          C={C}
          activeSeason={activeSeason}
          statusSlices={statusSlices}
        />

        {/* Top 5 workers */}
        <TopWorkerCard
          C={C}
          activeSeason={activeSeason}
          topWorkerPreview={topWorkerPreview}
          workerMax={workerMax}
        />

        {/* Summary profit margin mini — khusus owner */}
        {isOwner && (
          <MarginCard
            C={C}
            theme={theme}
            activeSeason={activeSeason}
            summary={summary}
          />
        )}
      </div>
    </div>
  );
};

export default AnalyticsPreview;
