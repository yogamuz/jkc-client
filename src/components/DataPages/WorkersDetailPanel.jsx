import { useEffect, useState, useCallback, useRef } from "react";
import { ChevronLeft, FileDown, ClipboardList, Wallet, Banknote, CircleDollarSign } from "lucide-react";
import CircuitBg from "../ui/CircuitBg";
import CornerGlow from "../ui/CornerGlow";
import {
  useWorkersColors,
  glassCard,
  cell,
  fmtRp,
  fmtDate,
  apiFetch,
  textGlow,
  glow,
  exportUnpaidWorkerDetailPDF,
} from "./workers.utils";
import { markWorkerPaid } from "../../services/orderService";

import { useTheme } from "../../context/ThemeContext";
import { SkeletonRows } from "../ui/Skeleton";
import TablePagination from "../ui/TablePagination";

const WorkerDetailPanel = ({ workerName, seasons, onBack, onGoToOrder }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [seasonId, setSeasonId] = useState("");
  const [paidFilter, setPaidFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [savingPaid, setSavingPaid] = useState(false);
  const detailRequest = useRef(null);
  const [exporting, setExporting] = useState(false);
  const detailPath = `/api/workers/${encodeURIComponent(workerName)}`;

  const fetchDetail = useCallback(async (signal, background = false) => {
    if (!background) setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ seasonId, page, paidFilter });
      const res = await apiFetch(`${detailPath}?${params}`, signal);
      if (!signal.aborted) setDetail(res.data);
    } catch (err) {
      if (!signal.aborted) setError(err.message);
    } finally {
      if (!signal.aborted && !background) setLoading(false);
    }
  }, [detailPath, seasonId, page, paidFilter]);
  const handleTogglePaid = async (row) => {
    if (savingPaid || loading) return;
    const signal = detailRequest.current?.signal;
    setSavingPaid(true);
    setError(null);

    try {
      const { data } = await markWorkerPaid(row.orderId, workerName, !row.isPaid);
      if (signal?.aborted) return;
      const worker = data.workers.find((entry) => entry.name === workerName.toUpperCase());
      const amount = row.salary || 0;
      const paidDelta = worker.isPaid === row.isPaid ? 0 : worker.isPaid ? amount : -amount;
      const matchesFilter = paidFilter === "ALL" || worker.isPaid === (paidFilter === "PAID");

      setDetail((current) => ({
        ...current,
        totalPaid: current.totalPaid + paidDelta,
        totalUnpaid: current.totalUnpaid - paidDelta,
        history: current.history.flatMap((entry) => {
          if (entry.orderId !== row.orderId) return [entry];
          return matchesFilter ? [{ ...entry, isPaid: worker.isPaid, paidAt: worker.paidAt }] : [];
        }),
      }));

      if (!matchesFilter && page > 1 && detail.history.length === 1 && page === detail.totalPages) {
        setPage((value) => value - 1);
      } else if (!matchesFilter && page < detail.totalPages && signal) {
        await fetchDetail(signal, true);
      }
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      setSavingPaid(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    detailRequest.current = controller;
    fetchDetail(controller.signal);
    return () => controller.abort();
  }, [fetchDetail]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await apiFetch(`${detailPath}?${new URLSearchParams({ seasonId })}`);
      await exportUnpaidWorkerDetailPDF(data, workerName);
    } catch (err) {
      setError(err.message);
    } finally {
      setExporting(false);
    }
  };

  const statCards = detail
    ? [
        { label: "TOTAL ORDER", value: detail.totalOrders, accent: C.yellow, Icon: ClipboardList },
        {
          label: "TOTAL PENDAPATAN",
          value: fmtRp(detail.totalEarned),
          accent: C.cyan,
          Icon: Wallet,
        },
        {
          label: "TOTAL DIBAYAR",
          value: fmtRp(detail.totalPaid),
          accent: C.green,
          Icon: Banknote,
        },
        {
          label: "BELUM DIBAYAR",
          value: fmtRp(detail.totalUnpaid),
          accent: C.magenta,
          Icon: CircleDollarSign,
        },
      ]
    : [];

  const filteredHistory = detail?.history || [];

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
          <button
            onClick={onBack}
            style={{
              background: "transparent",
              border: "none",
              color: C.muted,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.68rem",
              fontWeight: 900,
              letterSpacing: "2px",
              marginBottom: "0.75rem",
              padding: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = C.text)}
            onMouseLeave={(e) => (e.currentTarget.style.color = C.muted)}
          >
            <ChevronLeft size={13} strokeWidth={2} /> BACK
          </button>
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
            WORKER DETAIL
          </div>
          <h1
            style={{
              fontSize: "clamp(1.8rem, 7vw, 3.5rem)",
              fontWeight: 900,
              color: C.cyan,
              margin: 0,
              letterSpacing: "-2px",
              fontFamily: "'Courier New', monospace",
              lineHeight: 0.9,
              textShadow: textGlow(C.cyan, theme),
            }}
          >
            {workerName}
          </h1>
          <div
            style={{
              width: "40px",
              height: "2px",
              background: C.cyan,
              marginTop: "10px",
              boxShadow: `0 0 10px ${C.cyan}`,
            }}
          />
        </div>

        {/* Filter controls */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {["ALL", "UNPAID", "PAID"].map((f) => (
            <button
              key={f}
              disabled={savingPaid}
              onClick={() => { setPage(1); setPaidFilter(f); }}
              style={{
                background:
                  paidFilter === f
                    ? f === "UNPAID"
                      ? C.magenta
                      : f === "PAID"
                        ? C.cyan
                        : C.yellow
                    : "transparent",
                border: `1px solid ${f === "UNPAID" ? C.magenta : f === "PAID" ? C.cyan : C.yellow}`,
                color:
                  paidFilter === f
                    ? "#000"
                    : f === "UNPAID"
                      ? C.magenta
                      : f === "PAID"
                        ? C.cyan
                        : C.yellow,
                padding: "0.5rem 0.875rem",
                fontFamily: "'Courier New', monospace",
                fontSize: "0.68rem",
                fontWeight: 900,
                letterSpacing: "1.5px",
                cursor: "pointer",
                boxShadow:
                  paidFilter === f
                    ? `0 0 10px ${f === "UNPAID" ? C.magenta : f === "PAID" ? C.cyan : C.yellow}40`
                    : "none",
              }}
            >
              {f}
            </button>
          ))}
          <select
            value={seasonId}
            disabled={savingPaid}
            onChange={(e) => { setPage(1); setSeasonId(e.target.value); }}
            style={{
              background: C.bg,
              border: `1px solid ${C.border}`,
              color: C.text,
              padding: "0.55rem 0.875rem",
              fontFamily: "'Courier New', monospace",
              fontSize: "0.8rem",
              fontWeight: 700,
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="">SEMUA SEASON</option>
            {seasons.map((s) => (
              <option key={s._id || s.id} value={s._id || s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleExport}
            disabled={!detail || exporting}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              background: "transparent",
              border: `1px solid ${C.magenta}`,
              color: C.magenta,
              padding: "0.55rem 0.875rem",
              cursor: detail ? "pointer" : "not-allowed",
              opacity: detail ? 1 : 0.5,
              fontSize: "0.68rem",
              fontWeight: 900,
              letterSpacing: "1.5px",
              fontFamily: "'Courier New', monospace",
            }}
            onMouseEnter={(e) =>
              detail &&
              (e.currentTarget.style.background = "rgba(255,60,172,0.08)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <FileDown size={13} strokeWidth={2} />
            EXPORT UNPAID
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      {detail && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "1rem",
            marginBottom: "1.5rem",
            position: "relative",
            zIndex: 1,
          }}
        >
          {statCards.map((s) => (
            <div key={s.label} style={glassCard(s.accent, C)}>
              <s.Icon aria-hidden="true" size={20} strokeWidth={1.5}
                style={{ position: "absolute", top: "14px", right: "14px", color: s.accent, opacity: 0.7 }} />
              <div
                style={{
                  fontSize: "0.55rem",
                  color: C.muted,
                  fontWeight: 700,
                  letterSpacing: "2.5px",
                  fontFamily: "'Courier New', monospace",
                  marginBottom: "6px",
                  paddingRight: "26px",
                }}
              >
                {s.label}
              </div>
              <div
                style={{
                  fontSize:
                    typeof s.value === "number"
                      ? "clamp(1.4rem, 5vw, 2rem)"
                      : "clamp(0.9rem, 3vw, 1.3rem)",
                  fontWeight: 900,
                  color: s.accent,
                  fontFamily: "'Courier New', monospace",
                  lineHeight: 1.1,
                  textShadow: textGlow(s.accent, theme),
                }}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>
      )}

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

      {/* History Table */}
      <div
        style={{
          border: `1px solid ${C.cyan}60`,
          overflow: "hidden",
          background: C.panel,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            borderBottom: `1px solid ${C.border}`,
            padding: "0.65rem 1.25rem",
            background: C.bg,
          }}
        >
          <span
            style={{
              fontSize: "0.6rem",
              fontWeight: 900,
              letterSpacing: "3px",
              color: C.cyan,
              fontFamily: "'Courier New', monospace",
            }}
          >
            HISTORY ORDER
          </span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              borderCollapse: "collapse",
              minWidth: "500px",
              width: "100%",
            }}
          >
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {[
                  "SEASON",
                  "CUSTOMER",
                  "TANGGAL",
                  "KATEGORI",
                  "GAJI",
                  "STATUS BAYAR",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "0.65rem 0.875rem",
                      fontSize: "0.6rem",
                      letterSpacing: "2px",
                      textAlign: "left",
                      color: C.cyan,
                      borderRight: `1px solid ${C.border}`,
                      background: C.bg,
                      fontFamily: "'Courier New', monospace",
                      fontWeight: 900,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows rows={6} cols={6} />
              ) : !detail ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "2.5rem",
                      textAlign: "center",
                      color: C.dim,
                      fontFamily: "monospace",
                      letterSpacing: "4px",
                      fontSize: "0.72rem",
                    }}
                  >
                    BELUM ADA ORDER
                  </td>
                </tr>
              ) : filteredHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "2.5rem",
                      textAlign: "center",
                      color: C.dim,
                      fontFamily: "monospace",
                      letterSpacing: "4px",
                      fontSize: "0.72rem",
                    }}
                  >
                    TIDAK ADA DATA
                  </td>
                </tr>
              ) : (
                filteredHistory.map((h, i) => (
                  <tr
                    key={h.orderId}
                    style={{
                      borderBottom: `1px solid ${C.border}`,
                      background: i % 2 === 0 ? C.panel : C.rowAlt,
                    }}
                  >
                    <td style={cell(true, C)}>{h.seasonName}</td>
                    <td style={cell(true, C)}>
                      <span
                        onClick={() =>
                          onGoToOrder?.({
                            seasonId: h.seasonId,
                            workerName: workerName,
                            orderId: h.orderId,
                            date: h.date,
                          })
                        }
                        style={{
                          cursor: onGoToOrder ? "pointer" : "default",
                          textDecoration: onGoToOrder
                            ? "underline dotted"
                            : "none",
                        }}
                        onMouseEnter={(e) =>
                          onGoToOrder && (e.currentTarget.style.color = C.cyan)
                        }
                        onMouseLeave={(e) =>
                          onGoToOrder && (e.currentTarget.style.color = "")
                        }
                      >
                        {h.customerName}
                      </span>
                    </td>
                    <td style={cell(false, C)}>{fmtDate(h.date)}</td>
                    <td style={cell(false, C)}>{h.category}</td>
                    <td
                      style={{
                        ...cell(false, C),
                        color: C.cyan,
                        fontWeight: 700,
                      }}
                    >
                      {fmtRp(h.salary)}
                    </td>
                    <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
                      <button
                        type="button"
                        disabled={savingPaid}
                        onClick={() => handleTogglePaid(h)}
                        style={{
                          display: "inline-block",
                          padding: "2px 10px",
                          fontSize: "0.6rem",
                          fontWeight: 900,
                          letterSpacing: "1px",
                          background: h.isPaid ? C.greenBg : C.magentaBg,
                          color: h.isPaid ? C.green : C.magenta,
                          border: `1px solid ${h.isPaid ? C.green : C.magenta}`,
                          fontFamily: "'Courier New', monospace",
                          cursor: "pointer",
                          boxShadow: glow(
                            theme,
                            `0 0 6px ${h.isPaid ? C.green : C.magenta}40`,
                          ),
                        }}
                      >
                        {h.isPaid ? "PAID" : "UNPAID"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination C={C} page={detail?.page ?? 1}
          totalPages={detail?.totalPages ?? 1} onPageChange={setPage} loading={loading || savingPaid} />
      </div>
    </div>
  );
};

export default WorkerDetailPanel;
