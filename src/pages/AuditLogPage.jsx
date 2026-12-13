import { useEffect, useMemo, useState } from "react";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import DatePicker from "../components/ui/DatePicker";
import AuditLogTable from "../components/AuditLog/AuditLogTable";
import TablePagination from "../components/ui/TablePagination";
import useAuditLog from "../hooks/useAuditLog";
import { tableAction, useDataPageColors } from "../constants/dataPage.constants";

const EMPTY_FILTERS = { entityType: "", actorRole: "admin", dateFrom: "", dateTo: "" };

const readFilters = (storageKey) => {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return {
      entityType: ["Order", "Season"].includes(stored?.entityType) ? stored.entityType : "",
      actorRole: ["admin", "owner"].includes(stored?.actorRole) ? stored.actorRole : EMPTY_FILTERS.actorRole,
      dateFrom: typeof stored?.dateFrom === "string" ? stored.dateFrom : "",
      dateTo: typeof stored?.dateTo === "string" ? stored.dateTo : "",
    };
  } catch {
    return EMPTY_FILTERS;
  }
};

const AuditLogPage = ({ accountId }) => {
  const C = useDataPageColors();
  const { logs, loading, error, fetchLogs, pagination } = useAuditLog();
  const storageKey = `jokicalm_audit_log_filters:${accountId}`;
  const [filters, setFilters] = useState(() => readFilters(storageKey));
  const { entityType, actorRole, dateFrom, dateTo } = filters;
  const hasCustomFilters = Boolean(entityType || dateFrom || dateTo || actorRole !== EMPTY_FILTERS.actorRole);
  const changeFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));

  const appliedFilters = useMemo(() => ({
    entityType,
    actorRole,
    dateFrom: dateFrom ? `${dateFrom}T00:00:00.000+07:00` : "",
    dateTo: dateTo ? `${dateTo}T23:59:59.999+07:00` : "",
  }), [entityType, actorRole, dateFrom, dateTo]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(filters));
    } catch {
      // Filter tetap bisa dipakai saat penyimpanan browser diblokir.
    }
  }, [storageKey, filters]);

  useEffect(() => {
    fetchLogs({ ...appliedFilters, page: 1 });
  }, [appliedFilters, fetchLogs]);

  const selectStyle = {
    background: C.bg,
    border: `1px solid ${C.border}`,
    color: C.text,
    padding: "0.55rem 0.875rem",
    fontFamily: "'Courier New', monospace",
    fontSize: "0.78rem",
    fontWeight: 700,
    outline: "none",
    cursor: "pointer",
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
            OWNER ONLY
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
            Audit Log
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

        {/* Filters */}
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
          <select
            aria-label="Jenis entitas"
            value={entityType}
            onChange={(e) => changeFilter("entityType", e.target.value)}
            style={selectStyle}
          >
            <option value="">SEMUA ENTITAS</option>
            <option value="Order">ORDER</option>
            <option value="Season">SEASON</option>
          </select>
          <select aria-label="Peran pelaku" value={actorRole} onChange={(e) => changeFilter("actorRole", e.target.value)} style={selectStyle}>
            <option value="admin">ADMIN</option>
            <option value="owner">OWNER</option>
          </select>
          <DatePicker value={dateFrom} onChange={(value) => changeFilter("dateFrom", value)} ariaLabel="Dari tanggal" style={{ width: "140px" }} />
          <span style={{ color: C.muted, fontFamily: "monospace", fontSize: "0.75rem" }}>—</span>
          <DatePicker value={dateTo} onChange={(value) => changeFilter("dateTo", value)} ariaLabel="Sampai tanggal" style={{ width: "140px" }} />
          {hasCustomFilters && (
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} style={tableAction(C, C.magenta)}>
              RESET
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          style={{
            background: "rgba(255,60,172,0.06)",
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

      <AuditLogTable logs={logs} loading={loading} />
      <TablePagination C={C} {...pagination} loading={loading}
        onPageChange={(page) => fetchLogs({ ...appliedFilters, page })} />
    </div>
  );
};

export default AuditLogPage;
