import { useEffect, useState, useCallback } from "react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import WorkerDetailPanel from "../components/DataPages/WorkersDetailPanel";
import WorkersTable from "../components/DataPages/WorkersTable";
import WorkersSummaryCards from "../components/DataPages/WorkersSummaryCards";
import AccountActivityPage from "./AccountActivityPage";
import { getUsers } from "../services/authService";
import { getWorkerRegistry } from "../services/workerRegistryService";
import {
  useWorkersColors,
  apiFetch,
} from "../components/DataPages/workers.utils";

const WorkersPage = ({
  isOwner = false,
  seasons = [],
  activeSeasonId = "",
  onGoToOrder,
  focusWorker,
  onFocusWorkerHandled,
}) => {
  const C = useWorkersColors();
  const [seasonId, setSeasonId] = useState(activeSeasonId || "");
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [admins, setAdmins] = useState(null);
  const [adminError, setAdminError] = useState("");
  const [workerRegistry, setWorkerRegistry] = useState(null);
  const [registryError, setRegistryError] = useState("");
  const [adminFeeHistory, setAdminFeeHistory] = useState(null);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = seasonId ? `?seasonId=${seasonId}` : "";
      const res = await apiFetch(`/api/workers${params}`);
      setWorkers(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [seasonId]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);
  // Season yang dipilih terhapus dari sidebar
  useEffect(() => {
    if (!seasonId || !seasons.length || seasons.some((s) => s.id === seasonId)) return;
    setSeasonId(seasons.some((s) => s.id === activeSeasonId) ? activeSeasonId : "");
  }, [seasons, seasonId, activeSeasonId]);
  useEffect(() => {
    if (!isOwner || !selectedWorker) return;
    let active = true;
    getUsers()
      .then(({ users }) => {
        if (active) {
          setAdmins(users.filter((user) => user.role === "admin" && user.workerAccess));
          setAdminError("");
        }
      })
      .catch((err) => { if (active) setAdminError(err.message); });
    getWorkerRegistry()
      .then(({ data }) => {
        if (active) {
          setWorkerRegistry(data);
          setRegistryError("");
        }
      })
      .catch((err) => { if (active) setRegistryError(err.message); });
    return () => { active = false; };
  }, [isOwner, selectedWorker]);

  useEffect(() => {
    if (focusWorker) {
      setSelectedWorker(focusWorker);
      onFocusWorkerHandled?.();
    }
  }, [focusWorker]);

  if (selectedWorker) {
    const registryName = selectedWorker.trim().replace(/\s+/g, " ").toUpperCase();
    const registryWorker = workerRegistry?.find(
      (worker) => worker.name === registryName,
    );
    const linkedAdmin = registryWorker && admins?.find(
      (admin) => admin.workerId === registryWorker.id,
    );
    const adminHistory = isOwner && linkedAdmin
      ? (adminFeeHistory?.accountId === linkedAdmin._id ? adminFeeHistory.history : null)
      : undefined;
    return (
      <WorkerDetailPanel
        workerName={selectedWorker}
        seasons={seasons}
        onBack={() => {
          setSelectedWorker(null);
          fetchWorkers(); // status bayar bisa berubah di halaman detail
        }}
        onSelectWorker={setSelectedWorker}
        onGoToOrder={onGoToOrder}
        adminLookupError={isOwner ? adminError || registryError : ""}
        adminHistory={adminHistory}
        showPayout={isOwner}
      >
        {isOwner && linkedAdmin && (
          <AccountActivityPage key={linkedAdmin._id} section="admin" accountId={linkedAdmin._id} tableOnly paymentSeasons={seasons}
            onAdminHistoryChange={setAdminFeeHistory} />
        )}
      </WorkerDetailPanel>
    );
  }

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

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: "1.75rem",
          flexWrap: "wrap",
          gap: "1rem",
          position: "relative",
          zIndex: 1,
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
            DATA
          </div>
          <h1
            style={{
              fontSize: "clamp(2rem, 8vw, 4rem)",
              fontWeight: 900,
              color: C.yellow,
              margin: 0,
              letterSpacing: "-2px",
              textTransform: "uppercase",
              fontFamily: "'Courier New', monospace",
              lineHeight: 0.9,
              textShadow: `0 0 40px ${C.yellow}60`,
            }}
          >
            Workers
          </h1>
          <div
            style={{
              width: "40px",
              height: "2px",
              background: C.yellow,
              marginTop: "10px",
              boxShadow: `0 0 10px ${C.yellow}`,
            }}
          />
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <select
            aria-label="Season"
            value={seasonId}
            onChange={(e) => setSeasonId(e.target.value)}
            style={{
              background: C.bg,
              border: `1px solid ${C.border}`,
              color: C.text,
              width: "60px",
              height: "34px",
              boxSizing: "border-box",
              padding: "4px 6px",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.78rem",
              fontWeight: 700,
              outline: "none",
              cursor: "pointer",
              letterSpacing: "1px",
            }}
          >
            <option value="">ALL</option>
            {seasons.map((s) => (
              <option key={s._id || s.id} value={s._id || s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <WorkersSummaryCards workers={workers} />

      {error && (
        <div
          style={{
            background: "rgba(200,71,90,0.06)",
            border: `1px solid ${C.magenta}`,
            padding: "0.75rem 1.25rem",
            color: C.magenta,
            fontWeight: 900,
            fontSize: "0.85rem",
            marginBottom: "1.25rem",
            fontFamily: "'Courier New', monospace",
            position: "relative",
            zIndex: 1,
          }}
        >
          ⚠ {error}
        </div>
      )}

      <WorkersTable
        workers={workers}
        loading={loading}
        onSelectWorker={setSelectedWorker}
      />
    </div>
  );
};

export default WorkersPage;
