import { useState } from "react";
import { useDataPageColors } from "../constants/dataPage.constants";
import { useTheme } from "../context/ThemeContext";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { Skeleton } from "../components/ui/Skeleton";
import useAnalyticsData from "../hooks/useAnalyticsData";
import AnalyticsHeader from "../components/Analytics/AnalyticsHeader";
import SummaryCards from "../components/Analytics/SummaryCards";
import OverviewTab from "../components/Analytics/OverviewTab";
import WorkersTab from "../components/Analytics/WorkersTab";

// ── Main ──
const AnalyticsPage = ({ season, seasons = [], isOwner = true }) => {
  const C = useDataPageColors();
  const { theme } = useTheme();

  const [tab, setTab] = useState("overview");

  const {
    summary,
    workerSummary,
    loading,
    selectedSeasonId,
    selectedSeason,
    handleSeasonChange,
    refresh,
    trendDaily,
    trendMonthly,
    byCategory,
    byPayment,
    byStatus,
    topWorkers,
    unpaidWorkers,
    trends,
  } = useAnalyticsData({ season, seasons, C, isOwner });

  if (!selectedSeason && seasons.length === 0)
    return (
      <div
        style={{
          padding: "2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          color: C.dim,
          fontFamily: "monospace",
          letterSpacing: "3px",
          fontSize: "0.8rem",
          background: C.bg,
        }}
      >
        BELUM ADA SEASON
      </div>
    );

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
    gap: "1rem",
    position: "relative",
    zIndex: 1,
  };

  return (
    <div
      style={{
        padding: "clamp(1rem, 4vw, 2.5rem)",
        background: C.bg,
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CircuitBg />
      <CornerGlow />

      <AnalyticsHeader
        C={C}
        theme={theme}
        selectedSeason={selectedSeason}
        seasons={seasons}
        selectedSeasonId={selectedSeasonId}
        handleSeasonChange={handleSeasonChange}
        tab={tab}
        setTab={setTab}
        refresh={refresh}
      />

      <SummaryCards C={C} summary={summary} trends={trends} />

      {tab === "overview" && (
        <OverviewTab
          C={C}
          theme={theme}
          gridStyle={gridStyle}
          summary={summary}
          trendDaily={trendDaily}
          trendMonthly={trendMonthly}
          byCategory={byCategory}
          byPayment={byPayment}
          byStatus={byStatus}
        />
      )}

      {tab === "workers" && (
        <WorkersTab
          C={C}
          gridStyle={gridStyle}
          workerSummary={workerSummary}
          topWorkers={topWorkers}
          unpaidWorkers={unpaidWorkers}
        />
      )}

      {loading && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            background: C.panel2,
            border: `1px solid ${C.border}`,
            padding: "8px 16px",
            fontSize: "0.7rem",
            fontFamily: "monospace",
            color: C.cyan,
            letterSpacing: "2px",
            zIndex: 999,
          }}
        >
          <Skeleton w={96} h={10} />
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
