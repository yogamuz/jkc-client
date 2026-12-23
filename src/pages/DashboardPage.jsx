import { ActiveRatesSkeleton } from "../components/skeletons/AccountActivitySkeleton";
import { useContext, useEffect } from "react";
import useOrder from "../hooks/useOrder";
import useSeasonAnalytics from "../hooks/useSeasonAnalytics";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { Skeleton } from "../components/ui/Skeleton";
import ThemeContext from "../context/ThemeContext"; // sesuaikan path
import { useDashboardColors } from "../components/Dashboard/dashboard.utils";
import DashboardHeader from "../components/Dashboard/DashboardHeader";
import StatCards from "../components/Dashboard/StatCards";
import ActiveRatesPanel from "../components/Dashboard/ActiveRatesPanel";
import AnalyticsPreview from "../components/Dashboard/AnalyticsPreview";

// ── Main ─────────────────────────────────────────────────

const OwnerDashboard = ({ C, theme, activeSeason, seasonCount, onNavigate, ratesPanel }) => {
  const { dashboard, fetchDashboard, loading: loadingDashboard } = useOrder();
  const { analytics, loading: loadingAnalytics } = useSeasonAnalytics(activeSeason?.id);
  const loading = loadingDashboard || loadingAnalytics;

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, seasonCount]);

  return (
    <>
      <StatCards
        C={C}
        theme={theme}
        dashboard={dashboard}
        loading={loading}
        isOwner
      />

      {ratesPanel}

      <AnalyticsPreview
        C={C}
        theme={theme}
        activeSeason={activeSeason}
        isOwner
        analytics={analytics}
        summary={analytics?.summary}
        workerSummary={analytics?.workerSummary}
        onNavigate={onNavigate}
      />

      {loading && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            background: C.panel,
            border: `1px solid ${C.border}`,
            padding: "8px 16px",
            fontSize: "0.65rem",
            fontFamily: "monospace",
            color: C.cyan,
            letterSpacing: "2px",
            zIndex: 999,
          }}
        >
          <Skeleton w={96} h={10} />
        </div>
      )}
    </>
  );
};

const DashboardPage = ({ onNavigate, seasons = [], seasonsLoading, user }) => {
  const C = useDashboardColors();
  const { theme } = useContext(ThemeContext);
  const isOwner = user?.role === "owner";
  const activeSeason = seasons.find((season) => season.isActive) || seasons[0] || null;
  const ratesPanel = seasonsLoading && !activeSeason ? <ActiveRatesSkeleton /> : (
    <ActiveRatesPanel C={C} theme={theme} activeSeason={activeSeason} onNavigate={isOwner ? onNavigate : undefined} />
  );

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

      <DashboardHeader C={C} theme={theme} activeSeason={activeSeason} ratesOnly={!isOwner} />

      {isOwner ? (
        <OwnerDashboard C={C} theme={theme} activeSeason={activeSeason} seasonCount={seasons.length} onNavigate={onNavigate} ratesPanel={ratesPanel} />
      ) : ratesPanel}
    </div>
  );
};

export default DashboardPage;
