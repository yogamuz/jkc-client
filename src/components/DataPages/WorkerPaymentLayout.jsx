import { summaryCardValue } from "../ui/summaryCard.styles";
import { PAYMENT_CONTROLS, tableAction } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { Skeleton } from "../ui/Skeleton";
import MatchSelect from "../ui/MatchSelect";
import SlidingIndicator from "../ui/SlidingIndicator";
import { glassCard, glow, textGlow, useWorkersColors } from "./workers.utils";

export const WorkerPaymentCards = ({ cards, loading = false }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  return (
    <div aria-label="Ringkasan" className="summary-stat-grid" style={{
      display: "grid", gridTemplateColumns: "var(--summary-stat-columns, repeat(auto-fit, minmax(min(100%, 140px), 1fr)))",
      gap: "var(--summary-stat-gap, 1rem)", marginBottom: "1.5rem", position: "relative", zIndex: 1,
    }}>
      {cards.map(({ label, value, accent, Icon }) => (
        <div key={label} className="summary-stat-card" style={{ ...glassCard(accent, C), containerType: "inline-size", padding: "var(--summary-card-padding, 1rem 1.25rem)" }}>
          <Icon aria-hidden="true" size={20} strokeWidth={1.5}
            style={{ position: "absolute", top: "14px", right: "14px", color: accent, opacity: 0.7 }} />
          <div style={{ fontSize: "0.55rem", color: C.muted, fontWeight: 700, letterSpacing: "2.5px", fontFamily: "'Courier New', monospace", marginBottom: "6px", paddingRight: "26px" }}>
            {label}
          </div>
          <div style={{
            ...summaryCardValue(value),
            color: accent,
            textShadow: textGlow(accent, theme),
          }}>
            {loading ? <Skeleton as="span" w={64} h={16} /> : value}
          </div>
        </div>
      ))}
    </div>
  );
};

export const WorkerPaymentFilters = ({ status, onStatusChange, onBulk, bulkDisabled, disabled, seasonId, onSeasonChange, seasons }) => {
  const C = useWorkersColors();
  const seasonOptions = [["", "ALL"], ...seasons];
  const accentOf = (label) => ({ UNPAID: C.magenta, PAID: C.cyan })[label] ?? C.yellow;
  return (
    <div className="jc-join jc-detail-controls relative z-[1]" style={{ "--jc-join-border": C.border, "--jc-join-bg": C.bg, marginBottom: "1.25rem" }}
      role="group" aria-label="Filter pembayaran">
      <SlidingIndicator color={accentOf(status)} />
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
        const accent = accentOf(label);
        return (
          <button key={label} type="button" aria-pressed={active} disabled={disabled} onClick={() => onStatusChange(label)}
            style={{ ...tableAction(C, accent), height: "34px", background: "transparent", color: active ? C.bg : accent, cursor: "pointer" }}>
            {label}
          </button>
        );
      })}
      <MatchSelect C={C} id="payment-season-filter" label="Season" disabled={disabled}
        value={Math.max(0, seasonOptions.findIndex(([id]) => id === seasonId))}
        max={seasonOptions.length - 1}
        onChange={(index) => onSeasonChange(seasonOptions[index][0])}
        format={(index) => seasonOptions[index][1]}
        style={{ minWidth: "60px", height: "34px", color: seasonId ? C.cyan : C.muted, ...(seasonId && { border: `1px solid ${C.cyan}` }) }} />
    </div>
  );
};

const historyColumnWidths = ["56px", "auto", "17%", "16%", "17%", "18%"];

// HP: keenam kolom muat tanpa digeser; teks panjang turun baris. !important karena style ditulis inline.
const HISTORY_MOBILE_CSS = `
@media (max-width: 767.98px) {
  .jc-history-table { min-width: 0 !important; }
  .jc-history-table col:nth-child(1) { width: 9% !important; }
  .jc-history-table col:nth-child(2) { width: 19% !important; }
  .jc-history-table col:nth-child(3) { width: 21% !important; }
  .jc-history-table col:nth-child(4) { width: 14% !important; }
  .jc-history-table col:nth-child(5) { width: 20% !important; }
  .jc-history-table col:nth-child(6) { width: 17% !important; }
  .jc-history-table th { text-indent: 0 !important; padding: 0.5rem 3px !important; font-size: 0.48rem !important; letter-spacing: 0 !important; white-space: normal !important; }
  .jc-history-table td:not([colspan]) { padding-left: 3px !important; padding-right: 3px !important; font-size: 0.54rem !important; white-space: normal !important; overflow-wrap: anywhere; }
  .jc-history-table td button { position: relative; width: 44px; min-width: 0 !important; height: 18px; padding: 0 !important; font-size: 0.5rem !important; letter-spacing: 0 !important; }
  /* Area tekan lebih besar dari tampilannya */
  .jc-history-table td button::after { content: ""; position: absolute; inset: -9px -4px; }
}
`;

export const WorkerPaymentTable = ({ columns, children, footer }) => {
  const C = useWorkersColors();
  return (
    <div className="jc-history" style={{ border: `1px solid ${C.cyan}60`, overflow: "hidden", background: C.panel, position: "relative", zIndex: 1 }}>
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0.65rem 1.25rem", background: C.bg }}>
        <span style={{ fontSize: "0.6rem", fontWeight: 900, letterSpacing: "3px", color: C.cyan, fontFamily: "'Courier New', monospace" }}>
          HISTORY ORDER
        </span>
      </div>
      <style>{HISTORY_MOBILE_CSS}</style>
      <div style={{ overflowX: "auto" }}>
        <table className="jc-history-table" style={{ borderCollapse: "collapse", tableLayout: "fixed", minWidth: "560px", width: "100%" }}>
          <colgroup>
            {historyColumnWidths.map((width, index) => <col key={index} style={{ width }} />)}
          </colgroup>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {columns.map((column) => (
                <th key={column} scope="col" style={{
                  padding: "0.65rem 0.65rem", fontSize: "0.6rem", letterSpacing: "2px", textAlign: column === "NO" ? "center" : "left", textIndent: column === "NO" ? "2px" : undefined, color: C.cyan,
                  borderRight: `1px solid ${C.border}`, background: C.bg, fontFamily: "'Courier New', monospace", fontWeight: 900, whiteSpace: "nowrap",
                }}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_td:not([colspan])]:h-9 [&_td:not([colspan])]:overflow-hidden [&_td:not([colspan])]:text-ellipsis md:[&_td:not([colspan])]:px-[0.65rem]! [&_td:not([colspan])]:py-1!">
            {children}
          </tbody>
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
      display: "inline-block", minWidth: "68px", padding: "2px 10px", fontSize: "0.6rem", fontWeight: 900, letterSpacing: "1px",
      background: isPaid ? C.greenBg : C.magentaBg, color: accent, border: `1px solid ${accent}`,
      fontFamily: "'Courier New', monospace", cursor: "pointer", boxShadow: glow(theme, `0 0 6px ${accent}40`),
    }}>
      {isPaid ? "PAID" : "UNPAID"}
    </button>
  );
};
