import { fmtRp } from "./analytics.utils";

const HEADERS = ["NO", "WORKER", "ORDER", "TOTAL EARNED", "TOTAL PAID", "UNPAID"];

const WorkerDetailTable = ({ C, workerSummary }) => (
  <div style={{ overflowX: "auto" }}>
    <table
      style={{
        borderCollapse: "collapse",
        width: "100%",
        fontSize: "0.9rem",
        fontFamily: "monospace",
      }}
    >
      <thead>
        <tr style={{ borderBottom: `1px solid ${C.border}` }}>
          {HEADERS.map((h) => (
            <th
              key={h}
              style={{
                padding: "10px 14px",
                color: C.yellow,
                fontWeight: 900,
                letterSpacing: "1.5px",
                width: h === "NO" ? "44px" : undefined,
                textAlign: h === "NO" ? "center" : "left",
                textIndent: h === "NO" ? "1.5px" : undefined,
                whiteSpace: "nowrap",
                background: C.bg,
              }}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {(workerSummary || []).map((w, i) => (
          <tr
            key={w.name}
            style={{
              borderBottom: `1px solid ${C.border}`,
              background: i % 2 === 0 ? C.panel2 : C.bg,
            }}
          >
            <td style={{ padding: "10px 14px", color: C.muted, textAlign: "center" }}>
              {i + 1}
            </td>
            <td style={{ padding: "10px 14px", color: C.text, fontWeight: 700 }}>
              {w.name}
            </td>
            <td style={{ padding: "10px 14px", color: C.muted }}>{w.orderCount}</td>
            <td style={{ padding: "10px 14px", color: C.cyan }}>
              {fmtRp(w.totalEarned)}
            </td>
            <td style={{ padding: "10px 14px", color: C.green }}>
              {fmtRp(w.totalPaid)}
            </td>
            <td
              style={{
                padding: "10px 14px",
                color: w.totalUnpaid > 0 ? C.magenta : C.dim,
                fontWeight: w.totalUnpaid > 0 ? 900 : 400,
              }}
            >
              {w.totalUnpaid > 0 ? fmtRp(w.totalUnpaid) : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default WorkerDetailTable;
