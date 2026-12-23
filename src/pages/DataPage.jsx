import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import FilterResetButton from "../components/ui/FilterResetButton";
import useOrder from "../hooks/useOrder";
import useRememberedDateFilter, { readRememberedDateFilter } from "../hooks/useRememberedDateFilter";
import { useDataPageColors, glow, PAGE_SIZES } from "../constants/dataPage.constants";
import { useTheme } from "../context/ThemeContext";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import SummaryCards from "../components/DataPages/SummaryCards";
import OrderTable from "../components/DataPages/OrderTable";
import AddOrderModal from "../components/DataPages/AddOrderModal";
import DatePicker from "../components/ui/DatePicker";
import MatchSelect from "../components/ui/MatchSelect";
import SeasonCountdown from "../components/SeasonCountdown";
import ConfirmModal from "../components/ui/ConfirmModal";
import * as orderService from "../services/orderService";

const ImportExcelModal = lazy(() => import("../components/DataPages/ImportExcelModal"));

const ORDER_PAGE_SIZE_KEY = "jokicalm_data_page_size";
const DEFAULT_ORDER_PAGE_SIZE = 25;

const readOrderPageSize = () => {
  try {
    const savedSize = Number(localStorage.getItem(ORDER_PAGE_SIZE_KEY));
    return PAGE_SIZES.includes(savedSize) ? savedSize : DEFAULT_ORDER_PAGE_SIZE;
  } catch {
    return DEFAULT_ORDER_PAGE_SIZE;
  }
};

const STATUS_CYCLE = { PENDING: "PROCESS", PROCESS: "DONE", DONE: "PENDING" };

const DEFAULT_KEYS = new Set([
  "no",
  "customerName",
  "date",
  "category",
  "payment",
  "price",
  "workers",
  "totalWorkerSalary",
  "profit",
  "status",
  "paid",
  "aksi",
  "REQ",
  "req",
  "WORKER",
  "worker",
  "TYPE",
  "type",
  "PAID",
]);
const toLocalISODate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt)) return "";
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};
const _t = new Date();
const TODAY = `${_t.getFullYear()}-${String(_t.getMonth() + 1).padStart(2, "0")}-${String(_t.getDate()).padStart(2, "0")}`;

const FILTER_STATUSES = ["", "PENDING", "DONE", "PROCESS"];

// HP: kontrol diperkecil; yang tidak muat turun ke baris berikutnya.
// !important karena ukuran kontrol ditulis inline.
const FILTER_CSS = `
@media (max-width: 768px) {
  .jc-order-filters { gap: 4px !important; }
  .jc-order-filters > button:first-child { width: 60px !important; padding: 0 !important; letter-spacing: 0 !important; }
  .jc-order-filters > div :is(button, input) { width: 84px !important; padding: 0 4px !important; }
  .jc-order-filters > div button { font-size: 0.6rem !important; white-space: nowrap; }
}
/* Layar sentuh: font input tetap 16px (index.css) agar iPhone tidak zoom, hanya tampilannya diperkecil 0.7x */
@media (max-width: 768px) and (pointer: coarse) {
  .jc-order-filters > div input {
    display: block; max-width: none; width: 120px !important; height: 48.6px !important; padding: 0 6px !important;
    border-width: 1.43px !important; transform: scale(0.7); transform-origin: 0 0; margin: 0 -36px -14.6px 0;
  }
}
`;

// ── Filter bar ────────────────────────────────────────────
const FilterBar = ({ filters, onChange, onReset, calendarFooter, lastFilterSummary }) => {
  const C = useDataPageColors();
  const controlSize = { width: "132px", height: "34px", boxSizing: "border-box" };
  const hasFilter =
    filters.dateFrom || filters.dateTo || filters.status || filters.workerName;

  return (
    <div style={{ marginBottom: "1.25rem", position: "relative", zIndex: 1 }}>
      {lastFilterSummary && (
        <p style={{ margin: "0 0 0.5rem", color: C.muted, fontFamily: "monospace", fontSize: "0.58rem", fontWeight: 900, textTransform: "uppercase" }}>
          {lastFilterSummary}
        </p>
      )}
      <style>{FILTER_CSS}</style>
      <div
        className="jc-order-filters"
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "flex-end",
        }}
      >
        {/* Quick: Hari ini */}
        <button
          onClick={() =>
            filters.dateFrom === TODAY && filters.dateTo === TODAY
              ? onChange({ dateFrom: "", dateTo: "" })
              : onChange({ dateFrom: TODAY, dateTo: TODAY })
          }
          style={{
            ...controlSize,
            background:
              filters.dateFrom === TODAY && filters.dateTo === TODAY
                ? C.yellow
                : "transparent",
            border: `1px solid ${filters.dateFrom === TODAY && filters.dateTo === TODAY ? C.yellow : C.border}`,
            color:
              filters.dateFrom === TODAY && filters.dateTo === TODAY
                ? "#000"
                : C.muted,
            padding: "5px 14px",
            fontSize: "0.65rem",
            fontWeight: 900,
            letterSpacing: "1.5px",
            cursor: "pointer",
            fontFamily: "'Courier New', monospace",
            boxShadow:
              filters.dateFrom === TODAY && filters.dateTo === TODAY
                ? `0 0 10px ${C.yellow}40`
                : "none",
          }}
        >
          HARI INI
        </button>

        {/* Date from */}
        <div>
          <div
            style={{
              fontSize: "0.52rem",
              color: C.muted,
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "monospace",
              marginBottom: "3px",
            }}
          >
            DARI
          </div>
          <DatePicker
            value={filters.dateFrom}
            onChange={(val) => onChange({ dateFrom: val })}
            calendarFooter={calendarFooter}
            style={controlSize}
          />
        </div>

        {/* Date to */}
        <div>
          <div
            style={{
              fontSize: "0.52rem",
              color: C.muted,
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "monospace",
              marginBottom: "3px",
            }}
          >
            SAMPAI
          </div>
          <DatePicker
            value={filters.dateTo}
            onChange={(val) => onChange({ dateTo: val })}
            calendarFooter={calendarFooter}
            style={controlSize}
          />
        </div>

        {/* Status filter */}
        <div>
          <div
            style={{
              fontSize: "0.52rem",
              color: C.muted,
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "monospace",
              marginBottom: "3px",
            }}
          >
            STATUS
          </div>
          <MatchSelect
            C={C}
            id="order-status-filter"
            label="Filter status"
            value={Math.max(0, FILTER_STATUSES.indexOf(filters.status))}
            max={FILTER_STATUSES.length - 1}
            onChange={(index) => onChange({ status: FILTER_STATUSES[index] })}
            format={(index) => FILTER_STATUSES[index] || "SEMUA"}
            style={{
              ...controlSize,
              ...(filters.status && { border: `1px solid ${C.cyan}`, boxShadow: `0 0 6px ${C.cyan}30` }),
              color: filters.status ? C.cyan : C.muted,
              padding: "5px 10px",
            }}
          />
        </div>

        {/* Worker filter */}
        <div>
          <div
            style={{
              fontSize: "0.52rem",
              color: C.muted,
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "monospace",
              marginBottom: "3px",
            }}
          >
            WORKER
          </div>
          <input
            type="text"
            value={filters.workerName}
            onChange={(e) =>
              onChange({ workerName: e.target.value.toUpperCase() })
            }
            placeholder="ACIL"
            style={{
              ...controlSize,
              background: C.trackBg,
              border: `1px solid ${filters.workerName ? C.cyan : C.border}`,
              color: filters.workerName ? C.cyan : C.text,
              padding: "5px 10px",
              fontSize: "0.75rem",
              fontFamily: "monospace",
              outline: "none",
            }}
          />
        </div>

        {/* Reset */}
        {hasFilter && <FilterResetButton C={C} onClick={onReset} />}
      </div>
    </div>
  );
};

// ── Main DataPage ─────────────────────────────────────────
const DataPage = ({
  season,
  user,
  focusOrder,
  onFocusHandled,
  onGoToWorker,
}) => {
  const isOwner = user?.role === "owner";
  const C = useDataPageColors();
  const { theme } = useTheme();
  const { loading: saving, error: mutationError, create, update, remove, markPaid } =
    useOrder();
  const [orderPage, setOrderPage] = useState(null);
  const pageSummaryRef = useRef(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [pageError, setPageError] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [page, setPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(readOrderPageSize);
  const [highlightOrderId, setHighlightOrderId] = useState(null);
  const filterStorageKey = user?.id ? `jokicalm_orders_last_date_filter:${user.id}` : null;
  const [filters, setFilters] = useState(() => {
    const range = readRememberedDateFilter(filterStorageKey)?.range;
    return {
      dateFrom: range?.from || "",
      dateTo: range?.to || "",
      status: "",
      workerName: "",
      customerName: "",
    };
  });
  const { rememberRange, calendarFooter, lastFilterSummary } = useRememberedDateFilter(
    filterStorageKey, filters.dateFrom, filters.dateTo,
  );

  useEffect(() => {
    setPage(1);
    setHighlightOrderId(null);
  }, [season?.id]);
  useEffect(() => {
    if (!focusOrder) return;
    setPage(1);
    setHighlightOrderId(focusOrder.orderId ?? null);
    if (focusOrder.workerName) {
      const patch = { workerName: focusOrder.workerName };
      if (focusOrder.date) {
        const iso = toLocalISODate(focusOrder.date);
        patch.dateFrom = iso;
        patch.dateTo = iso;
      }
      setFilters((f) => ({ ...f, ...patch }));
    }
    onFocusHandled?.();
  }, [focusOrder]);

  const handleFilterChange = (patch) => {
    const from = patch.dateFrom ?? filters.dateFrom;
    const to = patch.dateTo ?? filters.dateTo;
    if (from !== filters.dateFrom || to !== filters.dateTo) rememberRange(from, to);
    setPage(1);
    setHighlightOrderId(null);
    setFilters((f) => ({ ...f, ...patch }));
  };
  const handleFilterReset = () =>
    handleFilterChange({
      dateFrom: "",
      dateTo: "",
      status: "",
      workerName: "",
      customerName: "",
    });

  const seasonId = season?.id;
  useEffect(() => {
    if (!seasonId) return;
    const controller = new AbortController();
    const params = { page, limit: ordersPerPage };
    if (filters.workerName) params.workerName = filters.workerName;
    if (filters.customerName) params.customerName = filters.customerName;
    if (filters.status) params.status = filters.status;
    if (filters.dateFrom)
      params.dateFrom = new Date(filters.dateFrom + "T00:00:00.000").toISOString();
    if (filters.dateTo)
      params.dateTo = new Date(filters.dateTo + "T23:59:59.999").toISOString();
    if (highlightOrderId) params.focusOrderId = highlightOrderId;

    const previous = pageSummaryRef.current;
    const canReuseSummary = !highlightOrderId &&
      previous?.seasonId === seasonId &&
      previous.filters === filters &&
      previous.pageSize === ordersPerPage &&
      previous.refreshVersion === refreshVersion;

    setLoadingPage(true);
    setPageError("");
    const timer = setTimeout(async () => {
      try {
        if (canReuseSummary) params.includeSummary = "false";
        if (canReuseSummary && Math.abs(page - previous.page) === 1) {
          const next = page > previous.page;
          const anchor = next ? previous.data.at(-1) : previous.data[0];
          if (anchor?.id && anchor.date) {
            params.anchorId = anchor.id;
            params.anchorDate = anchor.date;
            params.direction = next ? "next" : "previous";
          }
        }
        let result = await orderService.getOrderPage(seasonId, params, controller.signal);
        if (canReuseSummary && !result.summary) {
          const expectedRows = Math.min(
            ordersPerPage,
            Math.max(0, previous.summary.totalOrder - (page - 1) * ordersPerPage),
          );
          if (result.data.length !== expectedRows || (page > 1 && expectedRows === 0)) {
            delete params.includeSummary;
            delete params.anchorId;
            delete params.anchorDate;
            delete params.direction;
            result = await orderService.getOrderPage(seasonId, params, controller.signal);
          } else {
            result = { ...result, summary: previous.summary };
          }
        }
        if (!controller.signal.aborted) {
          const loadedPage = {
            ...result, seasonId, pageSize: ordersPerPage, filters, refreshVersion,
          };
          pageSummaryRef.current = loadedPage;
          setOrderPage(loadedPage);
        }
      } catch (err) {
        if (!controller.signal.aborted) setPageError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoadingPage(false);
      }
    }, canReuseSummary ? 0 : 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [seasonId, page, ordersPerPage, filters, highlightOrderId, refreshVersion]);

  const currentResult =
    orderPage?.seasonId === seasonId &&
    orderPage?.pageSize === ordersPerPage &&
    orderPage?.filters === filters
      ? orderPage
      : null;
  const summary = currentResult?.summary;
  const totalOrders = summary?.totalOrder ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalOrders / ordersPerPage));
  const currentPage = Math.min(currentResult?.page ?? 1, totalPages);
  const pageStart = (currentPage - 1) * ordersPerPage;
  const pageOrders = currentResult?.data ?? [];
  const loading = saving || loadingPage;
  const error = mutationError || pageError;
  const refreshOrders = () => setRefreshVersion((version) => version + 1);

  const handlePageChange = (nextPage) => {
    setHighlightOrderId(null);
    setPage(nextPage);
  };
  const handleOrdersPerPageChange = (nextSize) => {
    setOrdersPerPage(nextSize);
    handlePageChange(1);
    try {
      localStorage.setItem(ORDER_PAGE_SIZE_KEY, String(nextSize));
    } catch {
      // The selected size still applies while the page is open.
    }
  };

  const hasFilter = !!(
    filters.dateFrom ||
    filters.dateTo ||
    filters.status ||
    filters.workerName ||
    filters.customerName
  );

  const handleCreate = async (body) => {
    const res = await create(body);
    if (res) {
      setShowModal(false);
      refreshOrders();
    }
    return res;
  };

  const handleAddOrder = async (body) => {
    const res = await handleCreate(body);
    if (res)
      setSuccessMsg(`Order "${body.customerName}" berhasil ditambahkan.`);
  };

  // Modal sukses hilang otomatis setelah 1.8 detik
  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(""), 1000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const handleUpdate = async (id, body) => {
    const result = await update(id, body);
    if (result) refreshOrders();
    return result;
  };

  // Konfirmasi hapus sekarang ditangani ConfirmModal di OrderTable
  const handleDelete = async (id) => {
    const result = await remove(id);
    if (result) refreshOrders();
    return result;
  };

  const handleMarkPaid = async (orderId, workerName, isPaid) => {
    if (await markPaid(orderId, workerName, isPaid)) refreshOrders();
  };

  const handleNotifyTelegram = async (orderId, customerName) => {
    try {
      await orderService.notifyTelegram(orderId);
      setSuccessMsg(`Job "${customerName}" terkirim ke Telegram.`);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          err.message ||
          "Gagal kirim ke Telegram.",
      );
    }
  };

  const handleUpdateStatus = async (orderId, currentStatus) => {
    const nextStatus = STATUS_CYCLE[currentStatus] || "PENDING";
    if (await update(orderId, { status: nextStatus })) refreshOrders();
  };

  const extraCols = (season?.extraColumns || []).filter(
    (c) => !DEFAULT_KEYS.has(c.key),
  );

  const allCols = [
    { key: "no", label: "NO", width: "44px" },
    { key: "customerName", label: "CUSTOMER", width: "140px" },
    { key: "date", label: "TANGGAL", width: "140px" },
    { key: "time", label: "JAM", width: "90px" },
    { key: "category", label: "KATEGORI", width: "130px" },
    { key: "payment", label: "BAYAR", width: "80px" },
    { key: "price", label: "HARGA", width: "110px" },
    { key: "workers", label: "WORKER", width: "120px" },
    { key: "totalWorkerSalary", label: "GAJI", width: "110px" },
    { key: "profit", label: "PROFIT", width: "110px" },
    { key: "keterangan", label: "NOTE", width: "160px" },
    { key: "status", label: "STATUS", width: "90px" },
    ...extraCols.map((c) => ({
      key: c.key,
      label: c.label,
      width: "110px",
      extra: true,
    })),
    { key: "paid", label: "PAID", width: "110px" },
    { key: "aksi", label: "AKSI", width: "80px" },
  ];

  if (!season)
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
        PILIH SEASON DI SIDEBAR
      </div>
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
              textShadow: glow(theme, `0 0 40px ${C.yellow}60`),
            }}
          >
            {season.name}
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
            {season.label}
          </div>
          <div
            style={{
              width: "40px",
              height: "2px",
              background: C.yellow,
              marginTop: "10px",
              boxShadow: `0 0 10px ${C.yellow}`,
            }}
          />
          <div style={{ marginTop: "14px" }}>
            <SeasonCountdown
              startDate={season.startDate}
              endDate={season.endDate}
            />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            disabled={loadingPage}
            aria-busy={loadingPage}
            onClick={() => {
              setLoadingPage(true);
              refreshOrders();
            }}
            style={{
              background: "transparent",
              border: `1px solid ${C.outlineBorder}`,
              color: C.text,
              padding: "0.6rem 1rem",
              cursor: loadingPage ? "wait" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontWeight: 700,
              fontSize: "0.72rem",
              letterSpacing: "2px",
              fontFamily: "'Courier New', monospace",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = C.outlineBorderHover)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = C.outlineBorder)
            }
          >
            <RefreshCw
              size={13}
              strokeWidth={2}
              className={loadingPage ? "motion-safe:animate-spin" : undefined}
              aria-hidden="true"
            />
            {loadingPage ? "MEMUAT..." : "REFRESH"}
          </button>
          <button
            onClick={() => setShowImport(true)}
            style={{
              background: "transparent",
              border: `1px solid ${C.cyan}`,
              color: C.cyan,
              padding: "0.6rem 1rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontWeight: 700,
              fontSize: "0.72rem",
              letterSpacing: "2px",
              fontFamily: "'Courier New', monospace",
              boxShadow: `0 0 8px ${C.cyan}20`,
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(0,229,255,0.07)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            ↑ IMPORT EXCEL
          </button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              background: C.yellow,
              border: `1px solid ${C.yellow}`,
              color: "#000",
              padding: "0.65rem 1.5rem",
              fontWeight: 900,
              fontSize: "0.78rem",
              letterSpacing: "2px",
              cursor: "pointer",
              fontFamily: "'Courier New', monospace",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              boxShadow: `0 0 20px ${C.yellow}50`,
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.boxShadow = `0 0 30px ${C.yellow}80`)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow = `0 0 20px ${C.yellow}50`)
            }
          >
            <Plus size={15} strokeWidth={2.5} /> TAMBAH ORDER
          </button>
        </div>
      </div>

      {/* SummaryCards: otomatis tampilkan data filtered kalau ada filter aktif */}
      <SummaryCards
        summary={isOwner || hasFilter ? summary : null}
        isOwner={isOwner}
        showAdminFee={isOwner || user?.role === "admin"}
        adminFeeTotal={summary?.totalGajiAdmin}
      />

      {error && isOwner && (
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

      <FilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleFilterReset}
        calendarFooter={calendarFooter}
        lastFilterSummary={lastFilterSummary}
      />

      <OrderTable
        orders={pageOrders}
        page={currentPage}
        pageStart={pageStart}
        totalPages={totalPages}
        totalOrders={totalOrders}
        onPageChange={handlePageChange}
        ordersPerPage={ordersPerPage}
        onOrdersPerPageChange={handleOrdersPerPageChange}
        loading={loading}
        allCols={allCols}
        extraCols={extraCols}
        season={season}
        isOwner={isOwner}
        onDelete={handleDelete}
        onUpdateStatus={handleUpdateStatus}
        onMarkPaid={handleMarkPaid}
        onUpdate={handleUpdate}
        onNotifyTelegram={handleNotifyTelegram}
        highlightOrderId={highlightOrderId}
        onSelectWorker={onGoToWorker}
      />

      {showModal && (
        <AddOrderModal
          season={season}
          isOwner={isOwner}
          onClose={() => setShowModal(false)}
          onCreate={handleAddOrder}
          loading={loading}
        />
      )}
      {showImport && (
        <Suspense fallback={<p role="status">Memuat impor Excel…</p>}>
          <ImportExcelModal
            season={season}
            onClose={() => setShowImport(false)}
            onCreate={create}
            onCreateBatch={orderService.createOrderBatch}
            onComplete={refreshOrders}
          />
        </Suspense>
      )}

      <ConfirmModal
        open={!!successMsg}
        variant="success"
        title="BERHASIL"
        message={successMsg}
        confirmText="OK"
        hideCancel
        onConfirm={() => setSuccessMsg("")}
        onCancel={() => setSuccessMsg("")}
      />
    </div>
  );
};

export default DataPage;