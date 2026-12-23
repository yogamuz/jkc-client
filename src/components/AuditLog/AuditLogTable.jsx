import { Fragment, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useDataPageColors, cell, glow } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { SkeletonRows } from "../ui/Skeleton";

const ACTION_COLOR_KEY = {
  CREATE: "green",
  UPDATE: "cyan",
  DELETE: "magenta",
};

const ACTION_LABEL = { CREATE: "Ditambahkan", UPDATE: "Diperbarui", DELETE: "Dihapus" };
const ENTITY_LABEL = { Order: "Order", Season: "Season", User: "Akun" };
const STATUS_LABEL = { PENDING: "Menunggu", PROCESS: "Diproses", DONE: "Selesai" };
// Warna sama dengan StatusBadge di tabel order
const STATUS_COLOR_KEY = { PENDING: "yellow", PROCESS: "green", DONE: "cyan" };
const FIELD_LABEL = {
  customerName: "Nama customer",
  date: "Tanggal order",
  category: "Layanan",
  payment: "Metode pembayaran",
  price: "Harga order",
  status: "Status",
  totalWorkerSalary: "Total gaji worker",
  profit: "Laba",
  workerSalaryPaid: "Gaji pekerja",
  adminFeePaid: "Fee admin",
  adminInputFee: "Fee input ID",
  adminInputFeePaid: "Fee input ID",
  adminInputFeesPaid: "Fee input ID",
  adminIdsAdded: "ID admin ditambahkan",
  jobTaken: "Order diambil",
  jobDropped: "Order dilepas",
  workerName: "Nama worker",
  accountId: "ID akun",
  amount: "Nominal",
  paidAt: "Waktu pembayaran",
  orderIds: "ID order",
  rateHistory: "Daftar tarif",
  name: "Nama",
  label: "Label",
  isActive: "Aktif",
  startDate: "Tanggal mulai",
  endDate: "Tanggal selesai",
  columnAdded: "Kolom ditambahkan",
  columnRemoved: "Kolom dihapus",
};

const SERVICE_LABEL = {
  joki: "Joki Rank",
  jokgen: "Joki Gendong",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T/;

const fmtRupiah = (n) =>
  n && n > 0 ? `Rp${Number(n).toLocaleString("id-ID")}` : "belum diatur";

const fmtValue = (val) => {
  if (val === null || val === undefined || val === "") return "kosong";
  if (typeof val === "boolean") return val ? "Ya" : "Tidak";
  if (typeof val === "string" && ISO_DATE.test(val)) {
    return new Date(val).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
  }
  if (Array.isArray(val)) return val.map(fmtValue).join(", ");
  if (typeof val === "object") {
    return Object.entries(val)
      .map(([k, v]) => `${FIELD_LABEL[k] || k}: ${fmtValue(v)}`)
      .join(", ");
  }
  return String(val);
};

// Hanya tampilan: log adalah riwayat, jadi badge tidak bisa diklik
const Pill = ({ color, bg = "transparent", theme, children }) => (
  <span
    style={{
      display: "inline-block",
      padding: "2px 10px",
      fontSize: "0.6rem",
      fontWeight: 900,
      letterSpacing: "1px",
      color,
      background: bg,
      border: `1px solid ${color}`,
      fontFamily: "'Courier New', monospace",
      boxShadow: glow(theme, `0 0 6px ${color}40`),
    }}
  >
    {children}
  </span>
);

const renderRateHistory = (val, mutedColor) => {
  const added = Array.isArray(val?.added) ? val.added : [];
  return (
    <details>
      <summary style={{ cursor: "pointer" }}>
        Rate diperbarui ({added.length} tier)
        {val?.note ? ` — catatan: ${val.note}` : ""}
      </summary>
      <div style={{ marginTop: "0.4rem", display: "grid", gap: "0.4rem" }}>
        {added.map((t, idx) => (
          <div key={`${t.tier}-${idx}`}>
            <strong>{t.tier}</strong>
            <div style={{ color: mutedColor }}>
              Harga toko: Joki Rank {fmtRupiah(t.rate_store_joki)}, Joki
              Gendong {fmtRupiah(t.rate_store_jokgen)}
            </div>
            <div style={{ color: mutedColor }}>
              Gaji pekerja: Joki Rank {fmtRupiah(t.rate_worker_joki)}, Joki
              Gendong {fmtRupiah(t.rate_worker_jokgen)}
            </div>
            {Array.isArray(t.promos) &&
              t.promos.map((p, pIdx) => (
                <div key={pIdx} style={{ color: mutedColor }}>
                  Promo {SERVICE_LABEL[p.service] || p.service}: {p.buyQty}+
                  {p.bonusQty} = {fmtRupiah(p.price)}
                </div>
              ))}
          </div>
        ))}
      </div>
    </details>
  );
};

// Di HP hanya AKSI dan ORDER / DATA yang tampil; sisanya muncul saat baris diketuk
const MOBILE_CSS = `
.jc-audit-toggle, .jc-audit-detail { display: none; }
@media (max-width: 768px) {
  .jc-audit-table { min-width: 0 !important; }
  .jc-audit-table :is(th, td):is(:nth-child(1), :nth-child(4), :nth-child(5)):not([colspan]) { display: none; }
  .jc-audit-row { cursor: pointer; }
  .jc-audit-toggle { display: inline-flex; }
  .jc-audit-detail { display: table-row; }
}
`;

const AuditLogTable = ({ logs, loading }) => {
  const [openId, setOpenId] = useState(null);
  const C = useDataPageColors();
  const { theme } = useTheme();

  const fmtDateTime = (d) =>
    d
      ? new Date(d).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Asia/Jakarta",
        })
      : "—";

  const fmtChanges = (changes, entityName) => {
    if (!changes) return "—";
    try {
      return Object.entries(changes).map(([key, val]) => {
        const label = FIELD_LABEL[key] || key;
        if (key === "customerName" && typeof val === "string" && val === entityName) return null;

        if (key === "rateHistory" && val && typeof val === "object") {
          return (
            <div key={key}>
              {renderRateHistory(val, C.muted)}
            </div>
          );
        }

        if (val && typeof val.isPaid === "boolean") {
          return (
            <div key={key}>
              {label}: {val.workerName && `${val.workerName} — `}
              <Pill theme={theme} color={val.isPaid ? C.cyan : C.muted} bg={val.isPaid ? C.cyanBg : undefined}>
                {val.isPaid ? "Sudah dibayar" : "Belum dibayar"}
              </Pill>
            </div>
          );
        }

        if (key === "jobTaken" || key === "jobDropped") {
          return <div key={key}>{label}{val?.workerName && ` oleh ${val.workerName}`}</div>;
        }

        if (key === "adminInputFeesPaid" && typeof val?.count === "number") {
          return <div key={key}>Fee input ID untuk {val.count} order ditandai sudah dibayar</div>;
        }

        if (val && typeof val === "object" && ("from" in val || "to" in val)) {
          if (key === "status") {
            const statusPill = (value) => {
              const colorKey = STATUS_COLOR_KEY[value];
              return (
                <Pill theme={theme} color={C[colorKey] || C.muted} bg={C[`${colorKey}Bg`]}>
                  {STATUS_LABEL[value] || fmtValue(value)}
                </Pill>
              );
            };
            return (
              <div key={key} style={{ margin: "2px 0" }}>
                {label}: {statusPill(val.from)} → {statusPill(val.to)}
              </div>
            );
          }
          const formatChangeValue = (value) => typeof value === "number" && ["price", "totalWorkerSalary", "profit"].includes(key)
              ? `Rp${value.toLocaleString("id-ID")}`
              : fmtValue(value);
          return (
            <div key={key}>
              {label}: {formatChangeValue(val.from)} →{" "}
              <span style={{ color: C.green, fontWeight: 700 }}>{formatChangeValue(val.to)}</span>
            </div>
          );
        }

        return (
          <div key={key}>
            {label}: {fmtValue(val)}
          </div>
        );
      });
    } catch {
      return "—";
    }
  };

  return (
    <div
      style={{
        border: `1px solid ${C.yellow}60`,
        overflow: "hidden",
        background: C.tableBg,
        position: "relative",
        zIndex: 1,
      }}
    >
      <style>{MOBILE_CSS}</style>
      <div style={{ overflowX: "auto" }}>
        <table className="jc-audit-table" style={{ borderCollapse: "collapse", minWidth: "700px", width: "100%", textTransform: "uppercase" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["WAKTU (WIB)", "AKSI", "ORDER / DATA", "OLEH", "PERUBAHAN"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "0.7rem 0.875rem",
                    fontSize: "0.6rem",
                    letterSpacing: "2px",
                    textAlign: "left",
                    color: C.yellow,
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
            {loading && logs.length === 0 ? (
              <SkeletonRows rows={6} cols={5} />
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: "2.5rem", textAlign: "center", color: C.dim, fontFamily: "monospace", letterSpacing: "4px", fontSize: "0.72rem" }}>
                  BELUM ADA LOG
                </td>
              </tr>
            ) : (
              logs.map((log, i) => {
                const accent = C[ACTION_COLOR_KEY[log.action]] || C.muted;
                const entityName = log.entityName || (log.entityType === "Order"
                  ? log.changes?.customerName?.to
                  : undefined);
                const isOpen = openId === log._id;
                const actor = log.performedBy?.username
                  ? log.performedBy.username.toUpperCase()
                  : "Sistem";
                const changes = fmtChanges(log.changes, entityName);
                const rowStyle = {
                  borderBottom: `1px solid ${C.border}`,
                  background: i % 2 === 0 ? C.tableBg : C.rowAlt,
                };
                return (
                  <Fragment key={log._id}>
                    <tr
                      className="jc-audit-row"
                      onClick={() => setOpenId(isOpen ? null : log._id)}
                      style={rowStyle}
                    >
                      <td style={{ ...cell(false, C), textTransform: "none" }}>{fmtDateTime(log.createdAt)}</td>
                      <td style={{ ...cell(false, C), verticalAlign: "middle" }}>
                        <Pill theme={theme} color={accent}>
                          {ACTION_LABEL[log.action] || log.action}
                        </Pill>
                      </td>
                      <td style={{ ...cell(true, C), whiteSpace: "normal" }}>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
                          <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                            {entityName && <div>{entityName}</div>}
                            {log.entityType === "Order" ? (
                              !entityName && <span style={{ color: C.muted, fontWeight: 400 }}>Order (sudah dihapus)</span>
                            ) : (
                              <span style={{ color: C.muted, fontWeight: 400 }}>
                                {ENTITY_LABEL[log.entityType] || log.entityType} #{String(log.entityId).slice(-6)}
                              </span>
                            )}
                          </div>
                          {/* Tanpa onClick sendiri: klik tombol diteruskan ke baris */}
                          <button
                            type="button"
                            className="jc-audit-toggle"
                            aria-expanded={isOpen}
                            aria-label={isOpen ? "Tutup detail" : "Lihat detail"}
                            style={{ padding: "6px", background: "transparent", border: "none", color: C.yellow, cursor: "pointer" }}
                          >
                            <ChevronDown size={16} style={{ transform: isOpen ? "rotate(180deg)" : "none" }} />
                          </button>
                        </div>
                      </td>
                      <td style={cell(false, C)}>{actor}</td>
                      <td style={{ ...cell(false, C), whiteSpace: "normal", maxWidth: "360px" }}>{changes}</td>
                    </tr>
                    {isOpen && (
                      <tr className="jc-audit-detail" style={rowStyle}>
                        <td colSpan={2} style={{ ...cell(false, C), whiteSpace: "normal", overflowWrap: "anywhere" }}>
                          <div style={{ display: "grid", gap: "0.6rem" }}>
                            <div>
                              <strong style={{ color: C.yellow }}>Waktu (WIB)</strong>
                              <div style={{ textTransform: "none" }}>{fmtDateTime(log.createdAt)}</div>
                            </div>
                            <div>
                              <strong style={{ color: C.yellow }}>Oleh</strong>
                              <div>{actor}</div>
                            </div>
                            <div>
                              <strong style={{ color: C.yellow }}>Perubahan</strong>
                              <div>{changes}</div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditLogTable;
