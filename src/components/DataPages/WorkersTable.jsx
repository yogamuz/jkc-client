import { useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, ArrowUpRight } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useWorkersColors, cell, fmtRp, workerColor } from "./workers.utils";
import { SkeletonRows } from "../ui/Skeleton";

const columns = [
  ["NO"], ["NAMA"], ["TOTAL ORDER"], ["UNPAID ORDER"],
  ["TOTAL PAID", "totalPaid"], ["BELUM DIBAYAR", "totalUnpaid"],
];

// HP: keenam kolom muat tanpa digeser, mengikuti tabel Worker Detail (WorkerPaymentLayout); judul tetap satu baris.
// !important karena style ditulis inline.
const MOBILE_CSS = `
@media (max-width: 767.98px) {
  .jc-workers-table { min-width: 0 !important; table-layout: fixed; }
  .jc-workers-table th:nth-child(1) { width: 6.2% !important; text-indent: 0 !important; }
  .jc-workers-table th:nth-child(2) { width: 16.5% !important; }
  .jc-workers-table th:nth-child(3) { width: 15.8% !important; }
  .jc-workers-table th:nth-child(4) { width: 17% !important; }
  .jc-workers-table th:nth-child(5) { width: 22.3% !important; }
  .jc-workers-table th:nth-child(6) { width: 22.2% !important; }
  .jc-workers-table th { padding: 0.5rem 2px !important; font-size: 0.44rem !important; letter-spacing: 0 !important; }
  .jc-workers-table th button { gap: 2px !important; text-align: left; }
  .jc-workers-table th svg { flex-shrink: 0; width: 8px; height: 8px; }
  .jc-workers-table td:not([colspan]) { height: 36px; padding: 4px 2px !important; font-size: 0.54rem !important; white-space: normal !important; overflow-wrap: anywhere; }
  .jc-workers-table td button { white-space: normal; overflow-wrap: anywhere; text-align: left; }
  .jc-workers-table td svg { flex-shrink: 0; width: 9px; height: 9px; }
}
@media (max-width: 370px) { .jc-workers-table td:not([colspan]) { font-size: 0.5rem !important; } }
`;

const WorkersTable = ({ workers, loading, onSelectWorker }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  // Awalnya urut abjad; nilai yang sama juga urut abjad supaya posisi tidak berubah tiap refresh
  const [sort, setSort] = useState({ field: null, direction: "descending" });
  const sortedWorkers = [...workers].sort((a, b) => {
    const difference = (a[sort.field] ?? 0) - (b[sort.field] ?? 0);
    return (sort.direction === "ascending" ? difference : -difference) || a.name.localeCompare(b.name);
  });

  const sortBy = (field) => {
    setSort((previous) => ({
      field,
      direction: previous.field === field && previous.direction === "descending" ? "ascending" : "descending",
    }));
  };

  return (
    <div style={{ border: `1px solid ${C.yellow}60`, overflow: "hidden", background: C.panel, position: "relative", zIndex: 1 }}>
      <style>{MOBILE_CSS}</style>
      <div style={{ overflowX: "auto" }}>
        <table className="jc-workers-table" style={{ borderCollapse: "collapse", minWidth: "600px", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map(([label, field]) => {
                const active = field === sort.field;
                const SortIcon = !active ? ArrowUpDown : sort.direction === "ascending" ? ArrowUp : ArrowDown;
                return (
                  <th key={label} scope="col" aria-sort={active ? sort.direction : undefined}
                    style={{ width: label === "NO" ? "44px" : undefined, padding: "0.7rem 0.875rem", fontSize: "0.6rem", letterSpacing: "2px", textAlign: label === "NO" ? "center" : "left", textIndent: label === "NO" ? "2px" : undefined, color: C.yellow, borderRight: `1px solid ${C.border}`, background: C.bg, fontFamily: "'Courier New', monospace", fontWeight: 900, whiteSpace: "nowrap" }}>
                    {field ? (
                      <button type="button" onClick={() => sortBy(field)}
                        style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "inherit", letterSpacing: "inherit", cursor: "pointer" }}>
                        {label} <SortIcon size={12} aria-hidden="true" />
                      </button>
                    ) : label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && workers.length === 0 ? (
              <SkeletonRows rows={6} cols={6} />
            ) : workers.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: "2.5rem", textAlign: "center", color: C.dim, fontFamily: "monospace", letterSpacing: "4px", fontSize: "0.72rem" }}>BELUM ADA WORKER</td></tr>
            ) : (
              sortedWorkers.map((w, i) => (
                <tr key={w.name} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 === 0 ? C.panel : C.rowAlt }}>
                  <td style={{ ...cell(false, C), color: C.muted, fontSize: "0.72rem", textAlign: "center" }}>{i + 1}</td>
                  <td style={cell(true, C)}>
                    <button
                      type="button"
                      onClick={() => onSelectWorker(w.name)}
                      title="Lihat detail"
                      style={{ display: "inline-flex", alignItems: "center", gap: "4px", background: "transparent", border: "none", padding: "4px 0", color: workerColor(w.name, theme), font: "inherit", cursor: "pointer", textDecoration: "underline dotted", textUnderlineOffset: "3px" }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = C.cyan; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = workerColor(w.name, theme); }}
                    >
                      {w.name} <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                    </button>
                  </td>
                  <td style={cell(false, C)}>{w.totalOrders}</td>
                  <td style={{ ...cell(false, C), color: w.unpaidOrders > 0 ? C.magenta : C.muted }}>
                    {w.unpaidOrders > 0 ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <AlertCircle size={11} strokeWidth={2} color={C.magenta} />
                        {w.unpaidOrders}
                      </span>
                    ) : w.unpaidOrders}
                  </td>
                  <td style={{ ...cell(false, C), color: C.green, fontWeight: 600 }}>{fmtRp(w.totalPaid)}</td>
                  <td style={{ ...cell(false, C), color: w.totalUnpaid > 0 ? C.magenta : C.muted, fontWeight: 600 }}>{fmtRp(w.totalUnpaid)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkersTable;
