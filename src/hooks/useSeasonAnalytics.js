import { useEffect, useState } from "react";
import { getSeasonAnalytics } from "../services/orderService";

const useSeasonAnalytics = (seasonId) => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!seasonId) return;
    const controller = new AbortController();
    setLoading(true);
    getSeasonAnalytics(seasonId, controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ seasonId, data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [seasonId, version]);

  return {
    analytics: result && result.seasonId === seasonId ? result.data : null,
    loading: Boolean(seasonId) && loading,
    refresh: () => setVersion((value) => value + 1),
  };
};

export default useSeasonAnalytics;
