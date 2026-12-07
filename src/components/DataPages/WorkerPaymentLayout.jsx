import { getInputS, PAYMENT_CONTROLS, tableAction } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { glassCard, glow, textGlow, useWorkersColors } from "./workers.utils";

export const WorkerPaymentCards = ({ cards }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  return (
    <div aria-label="Ringkasan" style={{
      display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
      gap: "1rem", marginBottom: "1.5rem", position: "relative", zIndex: 1,
    }}>
      {cards.map(({ label, value, accent, Icon }) => (
        <div key={label} style={glassCard(accent, C)}>
          <Icon aria-hidden="true" size={20} strokeWidth={1.5}
            style={{ position: "absolute", top: "14px", right: "14px", color: accent, opacity: 0.7 }} />
          <div style={{ fontSize: "0.55rem", color: C.muted, fontWeight: 700, letterSpacing: "2.5px", fontFamily: "'Courier New', monospace", marginBottom: "6px", paddingRight: "26px" }}>
            {label}
          </div>
          <div style={{
            fontSize: typeof value === "number" ? "clamp(1.4rem, 5vw, 2rem)" : "clamp(0.9rem, 3vw, 1.3rem)",
            fontWeight: 900, color: accent, fontFamily: "'Courier New', monospace",
            lineHeight: 1.1, textShadow: textGlow(accent, theme),
          }}>
            {value}
          </div>
        </div>
      ))}
    </div>
  );
};

export const WorkerPaymentFilters = ({ status, onStatusChange, onBulk, bulkDisabled, disabled, seasonId, onSeasonChange, seasons, children }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  return (
    <div className="relative z-[1] flex flex-wrap items-start gap-2" style={{ marginBottom: "1.25rem" }}
      role="group" aria-label="Filter pembayaran">
      {PAYMENT_CONTROLS.map(({ label, bulkPaid }) => {
        if (bulkPaid !== undefined) {
          return (
            <button key={label} type="button" disabled={disabled || bulkDisabled(bulkPaid)}
              className="disabled:opacity-50" style={{ ...tableAction(C, bulkPaid ? C.green : C.magenta), height: "34px" }}
              onClick={() => onBulk(bulkPaid)}>
              {label}
            </button>
          );
        }
        const active = status === label;
        const accent = { UNPAID: C.magenta, PAID: C.cyan }[label] ?? C.yellow;
        return (
          <button key={label} type="button" aria-pressed={active} disabled={disabled} onClick={() => onStatusChange(label)}
            style={{ ...tableAction(C, accent), height: "34px", background: active ? accent : "transparent", color: active ? "#000" : accent, cursor: "pointer" }}>
            {label}
          </button>
        );
      })}
      <select aria-label="Season" value={seasonId} disabled={disabled} onChange={(event) => onSeasonChange(event.target.value)}
        style={{
          ...getInputS(C), width: "60px", height: "34px", boxSizing: "border-box", background: C.trackBg,
          padding: "4px 6px", fontSize: "0.75rem", color: seasonId ? C.cyan : C.muted,
          borderColor: seasonId ? C.cyan : C.border, colorScheme: theme,
        }}>
        <option value="">ALL</option>
        {seasons.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
      {children && <div className="ml-3 min-w-[112px] flex-1">{children}</div>}
    </div>
  );
};

export const WorkerPaymentTable = ({ columns, children, footer }) => {
  const C = useWorkersColors();
  return (
    <div style={{ border: `1px solid ${C.cyan}60`, overflow: "hidden", background: C.panel, position: "relative", zIndex: 1 }}>
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0.65rem 1.25rem", background: C.bg }}>
        <span style={{ fontSize: "0.6rem", fontWeight: 900, letterSpacing: "3px", color: C.cyan, fontFamily: "'Courier New', monospace" }}>
          HISTORY ORDER
        </span>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", minWidth: "500px", width: "100%" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map((column) => (
                <th key={column} scope="col" style={{
                  padding: "0.65rem 0.875rem", fontSize: "0.6rem", letterSpacing: "2px", textAlign: "left", color: C.cyan,
                  borderRight: `1px solid ${C.border}`, background: C.bg, fontFamily: "'Courier New', monospace", fontWeight: 900, whiteSpace: "nowrap",
                }}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
      {footer}
    </div>
  );
};

export const WorkerPaymentEmptyRow = ({ children }) => {
  const C = useWorkersColors();
  return (
    <tr>
      <td colSpan={6} style={{ padding: "2.5rem", textAlign: "center", color: C.dim, fontFamily: "monospace", letterSpacing: "4px", fontSize: "0.72rem" }}>
        {children}
      </td>
    </tr>
  );
};

export const WorkerPaymentStatus = ({ isPaid, disabled, busy, onClick }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const accent = isPaid ? C.green : C.magenta;
  return (
    <button type="button" disabled={disabled} aria-busy={busy} onClick={onClick} style={{
      display: "inline-block", padding: "2px 10px", fontSize: "0.6rem", fontWeight: 900, letterSpacing: "1px",
      background: isPaid ? C.greenBg : C.magentaBg, color: accent, border: `1px solid ${accent}`,
      fontFamily: "'Courier New', monospace", cursor: "pointer", boxShadow: glow(theme, `0 0 6px ${accent}40`),
    }}>
      {isPaid ? "PAID" : "UNPAID"}
    </button>
  );
};
