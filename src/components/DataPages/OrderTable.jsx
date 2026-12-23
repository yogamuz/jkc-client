import { useState, useEffect } from "react";
import { ArrowUpRight, Trash2, Pencil, Eye, ChevronDown, ChevronLeft, ChevronRight, Palette, Rows3, Table } from "lucide-react";
import { FaTelegramPlane } from "react-icons/fa";
import { useDataPageColors, cell, PAGE_SIZES, isOrderColorful, setOrderColorful, useOrderColor } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { workerColor } from "./workers.utils";
import StatusBadge from "../ui/StatusBadge";
import { WorkerPaymentStatus } from "./WorkerPaymentLayout";
import EditOrderModal from "./EditOrderModal";
import ConfirmModal from "../ui/ConfirmModal";
import { SkeletonRows } from "../ui/Skeleton";

// Tombol mata hanya muncul kalau keterangan lebih panjang dari ini
const NOTE_LIMIT = 16;
const getNetProfit = (order, isOwner) =>
  (order.profit ?? 0) - (isOwner ? (order.adminInputFee?.amount ?? 0) : 0);

// Pilihan layout hanya ada di HP (layar lebar selalu memakai tabel); pilihan warna ada di semua layar
const LAYOUT_KEY = "jokicalm_order_mobile_layout";
const readLayout = () => {
  try {
    return localStorage.getItem(LAYOUT_KEY) === "table" ? "table" : "compact";
  } catch {
    return "compact";
  }
};
const LAYOUT_CSS = `
.jc-order-toggle, .jc-order-date { display: none; }
.jc-order-layouts { margin-bottom: 0.5rem; position: relative; z-index: 1; }
@media (min-width: 768.02px) { .jc-order-layouts > .jc-order-layout { display: none !important; } }
.jc-order-color[aria-pressed="true"] circle:nth-of-type(1) { color: #FF5C7A; }
.jc-order-color[aria-pressed="true"] circle:nth-of-type(2) { color: #1F9D2E; }
.jc-order-color[aria-pressed="true"] circle:nth-of-type(3) { color: #3FA9FF; }
.jc-order-color[aria-pressed="true"] circle:nth-of-type(4) { color: #C58BFF; }
.jc-order-color circle { stroke: currentColor; }
`;

// Layout ringkas: no, customer, dan tanggal dalam satu baris; semua kolom lain muncul saat baris diketuk.
// !important karena style sel ditulis inline.
const COMPACT_CSS = `
@media (max-width: 768px) {
  .jc-order-table { min-width: 0 !important; }
  .jc-order-table, .jc-order-table > tbody { display: block; }
  .jc-order-table > thead { display: none; }
  .jc-order-table > tbody > tr { display: flex; }
  .jc-order-table > tbody > tr > td { flex: 1; border-right: none !important; }
  .jc-order-table > tbody > tr:not(.jc-order-row) > td:nth-child(n+4) { display: none; }
  .jc-order-table > tbody > .jc-order-row {
    display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; padding: 0.35rem 0; cursor: pointer;
  }
  .jc-order-row > td { display: none; padding: 0.35rem 0.875rem !important; white-space: normal !important; overflow-wrap: anywhere; }
  .jc-order-row > td:nth-child(1) { display: block; padding-right: 0.6rem !important; }
  .jc-order-row > td:nth-child(1)::after { content: "."; }
  .jc-order-row > td:nth-child(2) { padding-left: 0 !important; }
  .jc-order-row:not(.is-open) .jc-order-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .jc-order-date { display: inline; margin-left: auto; flex-shrink: 0; white-space: nowrap; font-weight: 500; }
  .jc-order-row.is-open > td[data-label] {
    display: flex; grid-column: 1 / -1; justify-content: space-between; align-items: center; gap: 1rem;
  }
  .jc-order-row.is-open > td[data-label]::before { content: attr(data-label); color: var(--jc-order-label); font-size: 0.65rem; font-weight: 900; letter-spacing: 1px; }
  .jc-order-row > td:last-child button { padding: 10px !important; }
  .jc-order-toggle { display: inline-flex; flex-shrink: 0; }
}
`;

const OrderTable = ({
  orders,
  page,
  pageStart,
  totalPages,
  totalOrders,
  onPageChange,
  ordersPerPage,
  onOrdersPerPageChange,
  loading,
  allCols,
  extraCols,
  season,
  isOwner,
  onDelete,
  onUpdateStatus,
  onMarkPaid,
  onUpdate,
  onNotifyTelegram,
  highlightOrderId,
  onSelectWorker,
}) => {
  const C = useDataPageColors();
  const { theme } = useTheme();
  const [editOrder, setEditOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [noteTarget, setNoteTarget] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [layout, setLayout] = useState(readLayout);
  const layoutLabel = layout === "compact" ? "Ganti ke tampilan tabel" : "Ganti ke tampilan ringkas";
  const changeLayout = (key) => {
    setLayout(key);
    try {
      localStorage.setItem(LAYOUT_KEY, key);
    } catch {
      // Pilihan tetap berlaku selama halaman terbuka.
    }
  };
  const [colorful, setColorful] = useState(isOrderColorful);
  const colorLabel = colorful ? "Ganti ke warna abu-abu" : "Ganti ke tampilan berwarna";
  const colorOf = useOrderColor();
  const workerNameColor = (name) => (colorful ? workerColor(name, theme) : "");
  const toolButtonStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "34px",
    height: "34px",
    padding: 0,
    background: "transparent",
    border: `1px solid ${C.border}`,
    borderRadius: "6px",
    color: C.yellow,
    cursor: "pointer",
  };
  const toggleRow = (event, id) => {
    // Tombol dan nama worker punya aksi sendiri
    if (event.target.closest("button:not(.jc-order-toggle), .jc-order-worker")) return;
    setOpenId((current) => (current === id ? null : id));
  };
  const pagerButtonStyle = (disabled) => ({
    display: "inline-grid",
    placeItems: "center",
    width: 32,
    height: 32,
    padding: 0,
    border: `1px solid ${C.border}`,
    background: "transparent",
    color: C.text,
    opacity: disabled ? 0.45 : 1,
    cursor: disabled ? "not-allowed" : "pointer",
  });

  // Modal sukses hilang otomatis setelah 1.8 detik
  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(""), 1000);
    return () => clearTimeout(t);
  }, [successMsg]);

  const fmtRp = (n) => `Rp ${(n || 0).toLocaleString("id-ID")}`;
  const fmtDate = (d, month = "long") =>
    d
      ? new Date(d).toLocaleDateString("id-ID", {
          day: "numeric",
          month,
        })
      : "—";
  const fmtTime = (d) =>
    d
      ? new Date(d).toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : null;
  const handleUpdate = async (id, body) => {
    if ((await onUpdate(id, body)) === null) return;
    setEditOrder(null);
    setSuccessMsg(`Order "${body.customerName}" berhasil diupdate.`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if ((await onDelete(deleteTarget.id)) === null) return;
      setSuccessMsg(`Order "${deleteTarget.customerName}" berhasil dihapus.`);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  return (
    <>
      <style>{LAYOUT_CSS}</style>
      {layout === "compact" && <style>{COMPACT_CSS}</style>}
      <div className="jc-join jc-order-layouts" style={{ "--jc-join-border": C.border }}>
        {/* Satu tombol seperti ThemeToggle: ikon = tampilan tujuan */}
        <button
          type="button"
          onClick={() => changeLayout(layout === "compact" ? "table" : "compact")}
          aria-label={layoutLabel}
          title={layoutLabel}
          className="jc-order-layout"
          style={toolButtonStyle}
        >
          {layout === "compact" ? <Table size={16} strokeWidth={2} /> : <Rows3 size={16} strokeWidth={2} />}
        </button>
        <button
          type="button"
          className="jc-order-color"
          onClick={() => {
            setOrderColorful(!colorful);
            setColorful(!colorful);
          }}
          aria-pressed={colorful}
          aria-label={colorLabel}
          title={colorLabel}
          style={{ ...toolButtonStyle, color: colorful ? C.yellow : C.muted }}
        >
          <Palette size={16} strokeWidth={2} />
        </button>
      </div>
      <div
        style={{
          border: `1px solid ${C.yellow}60`,
          overflow: "hidden",
          background: C.tableBg,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table
            className="jc-order-table"
            style={{
              "--jc-order-label": C.yellow,
              borderCollapse: "collapse",
              minWidth: "700px",
              width: "100%",
            }}
          >
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {allCols.map((col) => (
                  <th
                    key={col.key}
                    style={{
                      padding: "0.7rem 0.875rem",
                      fontSize: "0.6rem",
                      letterSpacing: "2px",
                      // textIndent menyeimbangkan letterSpacing di kanan judul
                      textAlign: col.key === "no" ? "center" : "left",
                      textIndent: col.key === "no" ? "2px" : undefined,
                      width: col.width,
                      minWidth: col.width,
                      color: C.yellow,
                      borderRight: `1px solid ${C.border}`,
                      background: C.bg,
                      fontFamily: "'Courier New', monospace",
                      fontWeight: 900,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && orders.length === 0 ? (
                <SkeletonRows rows={8} cols={allCols.length} />
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={allCols.length}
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
              ) : (
                orders.map((order, i) => {
                  const avatarUser = order.adminInputFee?.amount != null ? order.adminInputFeeRecipient : order.updatedBy;
                  return (
                  <tr
                    key={order.id}
                    className={`jc-order-row${openId === order.id ? " is-open" : ""}`}
                    onClick={(event) => toggleRow(event, order.id)}
                    style={{
                      borderBottom: `1px solid ${
                        String(order.id) === String(highlightOrderId)
                          ? C.yellow
                          : C.border
                      }`,
                      background:
                        String(order.id) === String(highlightOrderId)
                          ? C.yellowBg
                            : (pageStart + i) % 2 === 0
                            ? C.tableBg
                            : C.rowAlt,
                    }}
                  >
                    <td
                      style={{
                        ...cell(false, C),
                        color: C.muted,
                        fontSize: "0.72rem",
                        textAlign: "center",
                      }}
                    >
                      {pageStart + i + 1}
                    </td>
                    <td
                      style={{
                        ...cell(true, C),
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span className="jc-order-name">{order.customerName}</span>
                      {order.adminInputFee?.amount != null && (
                        <span
                          title={`Upah admin ${fmtRp(order.adminInputFee.amount)}`}
                          style={{
                            background: C.greenBg,
                            border: `1px solid ${C.green}60`,
                            borderRadius: "999px",
                            color: C.green,
                            padding: "1px 5px",
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          +{order.adminInputFee.amount >= 1000
                            ? `${(order.adminInputFee.amount / 1000).toLocaleString("id-ID")}k`
                            : order.adminInputFee.amount.toLocaleString("id-ID")}
                        </span>
                      )}
                      {avatarUser?.avatar ? (
                        <img
                          src={avatarUser.avatar}
                          alt={avatarUser.username}
                          title={avatarUser.username}
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: `1px solid ${C.border}`,
                            flexShrink: 0,
                          }}
                        />
                      ) : avatarUser?.username ? (
                        <div
                          title={avatarUser.username}
                          style={{
                            width: "18px",
                            height: "18px",
                            borderRadius: "50%",
                            background: C.hoverBg,
                            border: `1px solid ${C.border}`,
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.5rem",
                            fontWeight: 900,
                            color: C.muted,
                            fontFamily: "monospace",
                            flexShrink: 0,
                          }}
                        >
                          {avatarUser.username[0].toUpperCase()}
                        </div>
                      ) : null}
                      <span className="jc-order-date" style={{ color: colorOf("TANGGAL") ?? C.muted }}>{fmtDate(order.date, "short")}</span>
                      <button
                        type="button"
                        className="jc-order-toggle"
                        aria-expanded={openId === order.id}
                        aria-label={openId === order.id ? "Tutup detail" : "Lihat detail"}
                        style={{ padding: "6px", background: "transparent", border: "none", color: C.yellow, cursor: "pointer" }}
                      >
                        <ChevronDown size={16} style={{ transform: openId === order.id ? "rotate(180deg)" : "none" }} />
                      </button>
                    </td>
                    <td data-label="TANGGAL" style={{ ...cell(false, C), color: colorOf("TANGGAL") ?? C.muted }}>{fmtDate(order.date)}</td>
                    <td
                      data-label="JAM"
                      style={{
                        ...cell(false, C),
                        fontVariantNumeric: "tabular-nums",
                        color: colorOf("JAM") ?? C.muted,
                      }}
                    >
                      {order.date ? fmtTime(order.date) : "—"}
                    </td>
                    <td data-label="KATEGORI" style={{ ...cell(false, C), ...(colorOf(order.category) && { color: colorOf(order.category), fontWeight: 700 }) }}>{order.category}</td>
                    <td data-label="BAYAR" style={{ ...cell(false, C), ...(colorOf(order.payment) && { color: colorOf(order.payment), fontWeight: 700 }) }}>
                      {order.payment || "—"}
                    </td>
                    <td
                      data-label="HARGA"
                      style={{
                        ...cell(false, C),
                        color: colorOf("HARGA") ?? C.text,
                        fontWeight: 600,
                      }}
                    >
                      {fmtRp(order.price)}
                    </td>
                    <td data-label="WORKER" style={cell(false, C)}>
                      {order.workers?.length > 0
                        ? order.workers.map((w, idx) => (
                            <span key={w.name}>
                              <span
                                className={onSelectWorker ? "jc-order-worker" : undefined}
                                onClick={() => onSelectWorker?.(w.name)}
                                style={{
                                  color: workerNameColor(w.name),
                                  fontWeight: colorful ? 700 : undefined,
                                  cursor: onSelectWorker
                                    ? "pointer"
                                    : "default",
                                  textDecoration: onSelectWorker
                                    ? "underline dotted"
                                    : "none",
                                }}
                                onMouseEnter={(e) =>
                                  onSelectWorker &&
                                  (e.currentTarget.style.color = C.cyan)
                                }
                                onMouseLeave={(e) =>
                                  onSelectWorker &&
                                  (e.currentTarget.style.color = workerNameColor(w.name))
                                }
                              >
                                {w.name}
                                {onSelectWorker && (
                                  <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" style={{ display: "inline", marginLeft: "3px", verticalAlign: "middle" }} />
                                )}
                              </span>
                              {idx < order.workers.length - 1 ? ", " : ""}
                            </span>
                          ))
                        : "—"}
                    </td>
                    <td
                      data-label="GAJI"
                      style={{
                        ...cell(false, C),
                        color: colorOf("GAJI") ?? C.text,
                        fontWeight: 600,
                      }}
                    >
                      {fmtRp(order.totalWorkerSalary)}
                    </td>
                    <td
                      data-label="PROFIT"
                      style={{
                        ...cell(true, C),
                        color: getNetProfit(order, isOwner) >= 0 ? colorOf("PROFIT") ?? C.text : C.magenta,
                      }}
                    >
                      {fmtRp(getNetProfit(order, isOwner))}
                    </td>
                    <td data-label="NOTE" style={cell(false, C)}>
                      {order.keterangan ? (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <span
                            title={order.keterangan}
                            style={{
                              display: "block",
                              maxWidth: "130px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              color: C.text,
                            }}
                          >
                            {order.keterangan}
                          </span>
                          {order.keterangan.length > NOTE_LIMIT && (
                            <button
                              onClick={() => setNoteTarget(order)}
                              title="Lihat keterangan lengkap"
                              style={{
                                background: "transparent",
                                border: "none",
                                color: C.cyan,
                                cursor: "pointer",
                                padding: "2px",
                                display: "inline-flex",
                                alignItems: "center",
                                flexShrink: 0,
                              }}
                            >
                              <Eye size={12} strokeWidth={2} />
                            </button>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td data-label="STATUS" style={{ ...cell(false, C), verticalAlign: "middle" }}>
                      <StatusBadge
                        status={order.status}
                        onClick={() => onUpdateStatus(order.id, order.status)}
                      />
                    </td>
                    {extraCols.map((c) => (
                      <td data-label={c.label} key={c.key} style={cell(false, C)}>
                        {order.extraFields?.get?.(c.key) ??
                          order.extraFields?.[c.key] ??
                          "—"}
                      </td>
                    ))}
                    <td data-label="PAID" style={cell(false, C)}>
                      {order.workers?.length > 0 ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "3px",
                          }}
                        >
                          {order.workers.map((w) => (
                            <WorkerPaymentStatus
                              key={w.name}
                              isPaid={w.isPaid}
                              onClick={() =>
                                onMarkPaid(order.id, w.name, !w.isPaid)
                              }
                            />
                          ))}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td data-label="AKSI" style={{ ...cell(false, C), textAlign: "center" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          justifyContent: "center",
                        }}
                      >
                        <button
                          type="button"
                          disabled={order.workers?.length > 0}
                          onClick={() =>
                            onNotifyTelegram?.(order.id, order.customerName)
                          }
                          style={{
                            background: "transparent",
                            border: "none",
                            color: C.muted,
                            cursor:
                              order.workers?.length > 0
                                ? "not-allowed"
                                : "pointer",
                            opacity: order.workers?.length > 0 ? 0.35 : 1,
                            padding: "4px",
                            display: "inline-flex",
                            alignItems: "center",
                          }}
                          onMouseEnter={(e) => {
                            if (!(order.workers?.length > 0))
                              e.currentTarget.style.color = C.cyan;
                          }}
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = C.muted)
                          }
                          title={
                            order.workers?.length > 0
                              ? "Job sudah diambil worker"
                              : "Kirim ke Telegram"
                          }
                        >
                          <FaTelegramPlane size={13} />
                        </button>
                        <button
                          onClick={() => setEditOrder(order)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: C.muted,
                            cursor: "pointer",
                            padding: "4px",
                            display: "inline-flex",
                            alignItems: "center",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = C.cyan)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = C.muted)
                          }
                          title="Edit order"
                        >
                          <Pencil size={13} strokeWidth={1.5} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(order)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: C.muted,
                            cursor: "pointer",
                            padding: "4px",
                            display: "inline-flex",
                            alignItems: "center",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = C.magenta)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = C.muted)
                          }
                          title="Hapus order"
                        >
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        {totalOrders > 0 && (
          <nav
            aria-label="Pagination order"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
              padding: "0.75rem",
              borderTop: `1px solid ${C.border}`,
              color: C.muted,
              fontFamily: "monospace",
              fontSize: "0.72rem",
            }}
          >
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              Order per halaman
              <select
                value={ordersPerPage}
                onChange={(event) => onOrdersPerPageChange(Number(event.target.value))}
                style={{
                  padding: "4px 8px",
                  border: `1px solid ${C.border}`,
                  background: C.trackBg,
                  color: C.text,
                }}
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>
            <span aria-live="polite">
              {pageStart + 1}–{pageStart + orders.length} dari {totalOrders} order
            </span>
            <div className="jc-join" style={{ "--jc-join-border": C.border }}>
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={page === 1}
                onClick={() => onPageChange(page - 1)}
                style={pagerButtonStyle(page === 1)}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span>{page} / {totalPages}</span>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={page === totalPages}
                onClick={() => onPageChange(page + 1)}
                style={pagerButtonStyle(page === totalPages)}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </div>

      {editOrder && (
        <EditOrderModal
          order={editOrder}
          season={season}
          isOwner={isOwner}
          onClose={() => setEditOrder(null)}
          onUpdate={handleUpdate}
          loading={loading}
        />
      )}

      <ConfirmModal
        open={!!noteTarget}
        variant="info"
        title={`NOTE — ${noteTarget?.customerName || ""}`}
        message={noteTarget?.keterangan}
        confirmText="TUTUP"
        hideCancel
        onConfirm={() => setNoteTarget(null)}
        onCancel={() => setNoteTarget(null)}
      />
      <ConfirmModal
        open={!!deleteTarget}
        variant="danger"
        title="HAPUS ORDER"
        message={`Yakin ingin menghapus order "${deleteTarget?.customerName}"?`}
        confirmText="HAPUS"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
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
    </>
  );
};

export default OrderTable;
