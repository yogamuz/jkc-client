import { useState, useEffect } from "react";
import { Trash2, Pencil, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { FaTelegramPlane } from "react-icons/fa";
import { useDataPageColors, cell, PAGE_SIZES } from "../../constants/dataPage.constants";
import StatusBadge from "../ui/StatusBadge";
import PaidBadge from "../ui/PaidBadge";
import EditOrderModal from "./EditOrderModal";
import ConfirmModal from "../ui/ConfirmModal";
import { SkeletonRows } from "../ui/Skeleton";

// Tombol mata hanya muncul kalau keterangan lebih panjang dari ini
const NOTE_LIMIT = 16;
const getNetProfit = (order, isOwner) =>
  (order.profit ?? 0) - (isOwner ? (order.adminInputFee?.amount ?? 0) : 0);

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
  const [editOrder, setEditOrder] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [noteTarget, setNoteTarget] = useState(null);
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
  const fmtDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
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
            style={{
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
                      textAlign: "left",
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
                      {order.customerName}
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
                    </td>
                    <td style={cell(false, C)}>{fmtDate(order.date)}</td>
                    <td
                      style={{
                        ...cell(false, C),
                        fontVariantNumeric: "tabular-nums",
                        color: C.muted,
                      }}
                    >
                      {order.date ? fmtTime(order.date) : "—"}
                    </td>
                    <td style={cell(false, C)}>{order.category}</td>
                    <td style={cell(false, C)}>{order.payment || "—"}</td>
                    <td
                      style={{
                        ...cell(false, C),
                        color: C.text,
                        fontWeight: 600,
                      }}
                    >
                      {fmtRp(order.price)}
                    </td>
                    <td style={cell(false, C)}>
                      {order.workers?.length > 0
                        ? order.workers.map((w, idx) => (
                            <span key={w.name}>
                              <span
                                onClick={() => onSelectWorker?.(w.name)}
                                style={{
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
                                  (e.currentTarget.style.color = "")
                                }
                              >
                                {w.name}
                              </span>
                              {idx < order.workers.length - 1 ? ", " : ""}
                            </span>
                          ))
                        : "—"}
                    </td>
                    <td
                      style={{
                        ...cell(false, C),
                        color: C.text,
                        fontWeight: 600,
                      }}
                    >
                      {fmtRp(order.totalWorkerSalary)}
                    </td>
                    <td
                      style={{
                        ...cell(true, C),
                        color: getNetProfit(order, isOwner) >= 0 ? C.text : C.magenta,
                      }}
                    >
                      {fmtRp(getNetProfit(order, isOwner))}
                    </td>
                    <td style={cell(false, C)}>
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
                    <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
                      <StatusBadge
                        status={order.status}
                        onClick={() => onUpdateStatus(order.id, order.status)}
                      />
                    </td>
                    {extraCols.map((c) => (
                      <td key={c.key} style={cell(false, C)}>
                        {order.extraFields?.get?.(c.key) ??
                          order.extraFields?.[c.key] ??
                          "—"}
                      </td>
                    ))}
                    <td style={cell(false, C)}>
                      {order.workers?.length > 0 ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "3px",
                          }}
                        >
                          {order.workers.map((w) => (
                            <PaidBadge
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

                    <td style={{ ...cell(false, C), textAlign: "center" }}>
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
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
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
