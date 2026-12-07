import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, FileDown, ClipboardList, Wallet, Banknote, CircleDollarSign } from "lucide-react";
import CircuitBg from "../ui/CircuitBg";
import CornerGlow from "../ui/CornerGlow";
import {
  useWorkersColors,
  cell,
  fmtRp,
  fmtDate,
  apiFetch,
  textGlow,
  exportUnpaidWorkerDetailPDF,
} from "./workers.utils";
import { markWorkerPaid, updatePaymentOrders } from "../../services/orderService";
import { tableAction, tableRow } from "../../constants/dataPage.constants";
import {
  WorkerPaymentCards, WorkerPaymentEmptyRow, WorkerPaymentFilters,
  WorkerPaymentStatus, WorkerPaymentTable,
} from "./WorkerPaymentLayout";

import { useTheme } from "../../context/ThemeContext";
import { SkeletonRows } from "../ui/Skeleton";
import TablePagination from "../ui/TablePagination";
import ConfirmModal from "../ui/ConfirmModal";
import useTablePageSize from "../../hooks/useTablePageSize";
import WorkerPayoutForm from "./WorkerPayoutForm";

const WorkerDetailPanel = ({ workerName, seasons, onBack, onGoToOrder, adminLookupError, adminHistory, showPayout, children }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedSeasonId, setSeasonId] = useState(null);
  const latestSeasonId = seasons[0]?.id || seasons[0]?._id || "";
  const seasonId = selectedSeasonId ?? latestSeasonId;
  const [paidFilter, setPaidFilter] = useState("ALL");
  const [showAdminPayments, setShowAdminPayments] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useTablePageSize("jokicalm_worker_payment_page_size");
  const [savingPaid, setSavingPaid] = useState(false);
  const [bulkPayment, setBulkPayment] = useState(null);
  const [paymentNotice, setPaymentNotice] = useState("");
  const detailRequest = useRef(null);
  const [exporting, setExporting] = useState(false);
  const detailPath = `/api/workers/${encodeURIComponent(workerName)}`;

  const fetchDetail = useCallback(async (signal, background = false) => {
    if (!background) setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ seasonId, page, pageSize, paidFilter });
      const res = await apiFetch(`${detailPath}?${params}`, signal);
      if (!signal.aborted) setDetail(res.data);
    } catch (err) {
      if (!signal.aborted) setError(err.message);
    } finally {
      if (!signal.aborted && !background) setLoading(false);
    }
  }, [detailPath, seasonId, page, pageSize, paidFilter]);
  const handleTogglePaid = async (row) => {
    if (savingPaid || loading) return;
    const signal = detailRequest.current?.signal;
    setSavingPaid(true);
    setError(null);
    setPaymentNotice("");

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
        filteredCount: current.filteredCount - Number(!matchesFilter),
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

  const handleBulkPayment = async () => {
    if (savingPaid || loading || !bulkPayment) return;
    const { isPaid } = bulkPayment;
    const signal = detailRequest.current?.signal;
    setSavingPaid(true);
    setError(null);
    setPaymentNotice("");
    try {
      const { data } = await apiFetch(`${detailPath}?${new URLSearchParams({ seasonId })}`);
      const orderIds = data.history.filter((row) => Boolean(row.isPaid) !== isPaid)
        .map((row) => row.orderId);
      const { updatedIds, failedCount } = await updatePaymentOrders(
        orderIds, (orderId) => markWorkerPaid(orderId, workerName, isPaid),
      );
      if (signal && !signal.aborted) {
        if (page === 1) await fetchDetail(signal, true);
        else setPage(1);
        const status = isPaid ? "PAID" : "UNPAID";
        setPaymentNotice(`${updatedIds.size} order ditandai ${status}.${failedCount ? ` ${failedCount} order gagal diperbarui.` : ""}`);
      }
    } catch (err) {
      if (!signal?.aborted) setError(err.message);
    } finally {
      setBulkPayment(null);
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

  const adminUnpaid = adminHistory?.reduce((total, row) => (
    row.isAdminFeePaid || (seasonId && row.seasonId !== seasonId) ? total : total + (row.adminFeeTotal || 0)
  ), 0);
  const statCards = detail
    ? [
        { label: "TOTAL ORDER", value: detail.totalOrders, accent: C.yellow, Icon: ClipboardList },
        {
          label: "TOTAL INCOME",
          value: fmtRp(detail.totalEarned),
          accent: C.cyan,
          Icon: Wallet,
        },
        {
          label: "TOTAL PAID",
          value: fmtRp(detail.totalPaid),
          accent: C.green,
          Icon: Banknote,
        },
        {
          label: "UNPAID",
          value: fmtRp(detail.totalUnpaid),
          accent: C.magenta,
          Icon: CircleDollarSign,
        },
        ...(adminHistory === undefined ? [] : [{
          label: "UNPAID WORKER + ADMIN",
          value: adminUnpaid == null ? "—" : fmtRp(detail.totalUnpaid + adminUnpaid),
          accent: C.magenta,
          Icon: Wallet,
        }]),
      ]
    : [];

  const filteredHistory = detail?.history || [];
  const currentPage = detail?.page ?? 1;
  const pageStart = (currentPage - 1) * pageSize;
  const adminFilterActive = Boolean(children) && showAdminPayments;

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
      </div>

      <div className="relative z-[1] flex flex-wrap items-center gap-3" style={{ marginBottom: "1.25rem" }}>
        {children && (
          <div role="group" aria-label="Jenis pembayaran" className="flex flex-wrap gap-2">
            {[false, true].map((isAdmin) => {
              const active = adminFilterActive === isAdmin;
              return (
                <button
                  key={String(isAdmin)}
                  type="button"
                  aria-pressed={active}
                  disabled={savingPaid}
                  onClick={() => setShowAdminPayments(isAdmin)}
                  style={{
                    ...tableAction(C, active ? C.yellow : C.muted),
                    background: active ? C.yellow : "transparent",
                    color: active ? "#000" : C.muted,
                    padding: "0.55rem 0.875rem",
                    cursor: "pointer",
                  }}
                >
                  {isAdmin ? "ADMIN" : "WORKER"}
                </button>
              );
            })}
          </div>
        )}
        {!adminFilterActive && (
          <button
            type="button"
            className="ml-auto"
            onClick={handleExport}
            disabled={!detail || exporting || savingPaid}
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
        )}
      </div>

      {adminLookupError && (
        <p role="alert" style={{ color: C.magenta, position: "relative", marginBottom: "1rem" }}>
          Gagal memeriksa akun admin. {adminLookupError}
        </p>
      )}

      {adminFilterActive && showPayout && (
        <div className="relative z-[1] mb-5">
          <WorkerPayoutForm key={workerName} workerName={workerName} />
        </div>
      )}
      {!adminFilterActive && detail && <WorkerPaymentCards cards={statCards} />}

      {!adminFilterActive && (
        <WorkerPaymentFilters
          status={paidFilter}
          onStatusChange={(status) => { setPage(1); setPaidFilter(status); }}
          onBulk={(isPaid) => setBulkPayment({ isPaid })}
          bulkDisabled={(isPaid) => loading || !detail?.totalOrders || paidFilter === (isPaid ? "PAID" : "UNPAID")}
          disabled={savingPaid}
          seasonId={seasonId}
          onSeasonChange={(id) => { setPage(1); setSeasonId(id); }}
          seasons={seasons.map((season) => [season._id || season.id, season.name])}
        >
          {showPayout && <WorkerPayoutForm key={workerName} workerName={workerName} />}
        </WorkerPaymentFilters>
      )}

      {!adminFilterActive && error && (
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
      {!adminFilterActive && paymentNotice && (
        <p role="status" style={{ color: C.cyan, position: "relative", marginBottom: "1rem" }}>
          {paymentNotice}
        </p>
      )}

      {!adminFilterActive && (
        <WorkerPaymentTable
          columns={["NO", "CUSTOMER", "TANGGAL", "KATEGORI", "GAJI", "STATUS BAYAR"]}
          footer={<TablePagination C={C} page={currentPage}
            totalPages={detail?.totalPages ?? 1} onPageChange={setPage} loading={loading || savingPaid}
            pageSize={pageSize} totalRows={detail?.filteredCount ?? 0} rowCount={loading ? 0 : filteredHistory.length}
            onPageSizeChange={(size) => { setPage(1); setPageSize(size); }} />}
        >
          {loading ? (
            <SkeletonRows rows={6} cols={6} />
          ) : filteredHistory.length ? (
            filteredHistory.map((h, i) => (
              <tr
                key={h.orderId}
                style={tableRow(i, C)}
              >
                <td style={cell(true, C)}>{pageStart + i + 1}</td>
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
                  <WorkerPaymentStatus
                    isPaid={h.isPaid}
                    disabled={savingPaid}
                    onClick={() => handleTogglePaid(h)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <WorkerPaymentEmptyRow>{detail ? "TIDAK ADA DATA" : "BELUM ADA ORDER"}</WorkerPaymentEmptyRow>
          )}
        </WorkerPaymentTable>
      )}
      {children && <div hidden={!adminFilterActive}>{children}</div>}
      {bulkPayment && createPortal(
        <ConfirmModal
          open
          title={bulkPayment.isPaid ? "BULK PAID" : "BULK UNPAID"}
          message={`Ubah semua order ${bulkPayment.isPaid ? "UNPAID menjadi PAID" : "PAID menjadi UNPAID"} milik ${workerName} di ${seasons.find((season) => (season._id || season.id) === seasonId)?.name || "semua season"}, termasuk order di halaman lain?`}
          confirmText={bulkPayment.isPaid ? "MARK PAID" : "MARK UNPAID"}
          variant="info"
          loading={savingPaid}
          onConfirm={handleBulkPayment}
          onCancel={() => { if (!savingPaid) setBulkPayment(null); }}
        />,
        document.body,
      )}
    </div>
  );
};

export default WorkerDetailPanel;
