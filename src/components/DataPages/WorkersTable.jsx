import { useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from "lucide-react";
import { useWorkersColors, cell, fmtRp } from "./workers.utils";
import { SkeletonRows } from "../ui/Skeleton";

const columns = [
  ["#"], ["NAMA"], ["TOTAL ORDER"], ["UNPAID ORDER"],
  ["TOTAL EARNED", "totalEarned"], ["TOTAL PAID", "totalPaid"], ["BELUM DIBAYAR", "totalUnpaid"], [""],
];

const WorkersTable = ({ workers, loading, onSelectWorker }) => {
  const C = useWorkersColors();
  const [sort, setSort] = useState({ field: "totalUnpaid", direction: "descending" });
  const sortedWorkers = [...workers].sort((a, b) => {
    const difference = (a[sort.field] ?? 0) - (b[sort.field] ?? 0);
    return sort.direction === "ascending" ? difference : -difference;
  });

  const sortBy = (field) => {
    setSort((previous) => ({
      field,
      direction: previous.field === field && previous.direction === "descending" ? "ascending" : "descending",
    }));
  };

  return (
    <div style={{ border: `1px solid ${C.yellow}60`, overflow: "hidden", background: C.panel, position: "relative", zIndex: 1 }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", minWidth: "600px", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map(([label, field]) => {
                const active = field === sort.field;
                const SortIcon = !active ? ArrowUpDown : sort.direction === "ascending" ? ArrowUp : ArrowDown;
                return (
                  <th key={label} scope="col" aria-sort={active ? sort.direction : undefined}
                    style={{ padding: "0.7rem 0.875rem", fontSize: "0.6rem", letterSpacing: "2px", textAlign: "left", color: C.yellow, borderRight: `1px solid ${C.border}`, background: C.bg, fontFamily: "'Courier New', monospace", fontWeight: 900, whiteSpace: "nowrap" }}>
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
              <SkeletonRows rows={6} cols={8} />
            ) : workers.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: "2.5rem", textAlign: "center", color: C.dim, fontFamily: "monospace", letterSpacing: "4px", fontSize: "0.72rem" }}>BELUM ADA WORKER</td></tr>
            ) : (
              sortedWorkers.map((w, i) => (
                <tr key={w.name} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 === 0 ? C.panel : C.rowAlt }}>
                  <td style={{ ...cell(false, C), color: C.muted, fontSize: "0.72rem" }}>{i + 1}</td>
                  <td style={{ ...cell(true, C), color: C.yellow }}>{w.name}</td>
                  <td style={cell(false, C)}>{w.totalOrders}</td>
                  <td style={{ ...cell(false, C), color: w.unpaidOrders > 0 ? C.magenta : C.muted }}>
                    {w.unpaidOrders > 0 ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <AlertCircle size={11} strokeWidth={2} color={C.magenta} />
                        {w.unpaidOrders}
                      </span>
                    ) : w.unpaidOrders}
                  </td>
                  <td style={{ ...cell(false, C), color: C.text, fontWeight: 600 }}>{fmtRp(w.totalEarned)}</td>
                  <td style={{ ...cell(false, C), color: C.green, fontWeight: 600 }}>{fmtRp(w.totalPaid)}</td>
                  <td style={{ ...cell(false, C), color: w.totalUnpaid > 0 ? C.magenta : C.muted, fontWeight: 600 }}>{fmtRp(w.totalUnpaid)}</td>
                  <td style={{ ...cell(false, C), textAlign: "center" }}>
                    <button
                      onClick={() => onSelectWorker(w.name)}
                      style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, cursor: "pointer", padding: "4px 10px", display: "inline-flex", alignItems: "center", gap: "4px", fontFamily: "'Courier New', monospace", fontSize: "0.6rem", fontWeight: 900, letterSpacing: "1px" }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.cyan; e.currentTarget.style.color = C.cyan; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted; }}
                    >
                      DETAIL <ChevronRight size={11} strokeWidth={2} />
                    </button>
                  </td>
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
