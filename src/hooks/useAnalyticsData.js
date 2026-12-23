import { useEffect, useMemo, useState } from "react";
import useSeasonAnalytics from "./useSeasonAnalytics";
import { calcSeasonTrend } from "../components/Analytics/analytics.utils";
import * as orderService from "../services/orderService";

// Semua state, fetch, dan data turunan untuk AnalyticsPage
const useAnalyticsData = ({ season, seasons, C, isOwner = true }) => {
  const [selectedSeasonId, setSelectedSeasonId] = useState(season?.id || null);
  const { analytics, loading, refresh } = useSeasonAnalytics(selectedSeasonId);
  const summary = analytics?.summary;
  const workerSummary = analytics?.workerSummary;

  useEffect(() => {
    if (season?.id && season.id !== selectedSeasonId) {
      setSelectedSeasonId(season.id);
    }
  }, [season?.id]);

  // Season yang dipilih terhapus dari sidebar
  useEffect(() => {
    if (season?.id && seasons.length && !seasons.some((s) => s.id === selectedSeasonId)) {
      setSelectedSeasonId(season.id);
    }
  }, [seasons, season?.id, selectedSeasonId]);

  const selectedSeason = useMemo(
    () => seasons.find((s) => s.id === selectedSeasonId) || season || null,
    [selectedSeasonId, seasons, season],
  );

  const handleSeasonChange = (id) => {
    setSelectedSeasonId(id);
  };

  // ── Season sebelumnya (urut berdasarkan tanggal dibuat) ──
  const prevSeason = useMemo(() => {
    const sorted = [...seasons].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    );
    const idx = sorted.findIndex((s) => s.id === selectedSeasonId);
    return idx > 0 ? sorted[idx - 1] : null;
  }, [seasons, selectedSeasonId]);

  const [prevSummary, setPrevSummary] = useState(null);

  useEffect(() => {
    setPrevSummary(null);
    if (!isOwner || !prevSeason?.id) return;
    let active = true;
    orderService
      .getSeasonSummary(prevSeason.id)
      .then((res) => active && setPrevSummary(res.data))
      .catch(() => active && setPrevSummary(null));
    return () => {
      active = false;
    };
  }, [prevSeason?.id, isOwner]);

  // ── Derived data ──
  const trendDaily = useMemo(
    () => (analytics?.daily || []).slice(-30).map(({ date, omset }) => ({
      label: new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      }),
      omset,
    })),
    [analytics],
  );

  const trendMonthly = useMemo(() => {
    const map = new Map();
    for (const { date, omset } of analytics?.daily || []) {
      const month = date.slice(0, 7);
      map.set(month, (map.get(month) || 0) + omset);
    }
    return [...map].map(([key, omset]) => {
      const [y, m] = key.split("-");
      const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(
        "id-ID",
        { month: "short", year: "2-digit" },
      );
      return { label, omset };
    });
  }, [analytics]);

  const byCategory = analytics?.byCategory || [];
  const byPayment = analytics?.byPayment || [];
  const byStatus = useMemo(() => {
    const STATUS_COLORS = {
      DONE: C.green,
      PROCESS: C.cyan,
      PENDING: C.yellow,
      CANCEL: C.magenta,
    };
    return (analytics?.byStatus || []).map(({ label, value }) => ({
      label,
      value,
      color: STATUS_COLORS[label] || C.muted,
    }));
  }, [analytics, C]);

  const topWorkers = useMemo(
    () =>
      [...(workerSummary || [])]
        .sort((a, b) => b.totalEarned - a.totalEarned)
        .slice(0, 10),
    [workerSummary],
  );

  const unpaidWorkers = useMemo(
    () =>
      (workerSummary || [])
        .filter((w) => w.totalUnpaid > 0)
        .sort((a, b) => b.totalUnpaid - a.totalUnpaid),
    [workerSummary],
  );

  const trends = useMemo(
    () => ({
      order: calcSeasonTrend(summary?.totalOrder, prevSummary?.totalOrder),
      omset: calcSeasonTrend(summary?.totalOmset, prevSummary?.totalOmset),
      gaji: calcSeasonTrend(
        summary?.totalGajiWorker,
        prevSummary?.totalGajiWorker,
      ),
      profit: calcSeasonTrend(summary?.profitBersih, prevSummary?.profitBersih),
    }),
    [summary, prevSummary],
  );

  return {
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
  };
};

export default useAnalyticsData;
