import { summaryCardValue } from "../ui/summaryCard.styles";
import { Users, ClipboardList, Wallet, CircleDollarSign } from "lucide-react";
import { useWorkersColors, glassCard, fmtRp, textGlow } from "./workers.utils";
import { useTheme } from "../../context/ThemeContext";

const WorkersSummaryCards = ({ workers }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const totalEarned = workers.reduce((s, w) => s + w.totalEarned, 0);
  const totalUnpaid = workers.reduce((s, w) => s + w.totalUnpaid, 0);
  const totalOrders = workers.reduce((s, w) => s + w.totalOrders, 0);

  const summaryCards = [
    { label: "TOTAL WORKER", value: workers.length, accent: C.yellow, Icon: Users },
    { label: "TOTAL ORDER", value: totalOrders, accent: C.cyan, Icon: ClipboardList },
    { label: "TOTAL EARNED", value: fmtRp(totalEarned), accent: C.green, Icon: Wallet },
    { label: "BELUM DIBAYAR", value: fmtRp(totalUnpaid), accent: C.magenta, Icon: CircleDollarSign },
  ];

  return (
    <div className="summary-stat-grid" style={{
      display: "grid",
      gridTemplateColumns: "var(--summary-stat-columns, repeat(auto-fit, minmax(min(100%, 140px), 1fr)))",
      gap: "var(--summary-stat-gap, 1rem)",
      marginBottom: "1.5rem",
      position: "relative",
      zIndex: 1,
    }}>
      {summaryCards.map((s) => (
        <div key={s.label} className="summary-stat-card" style={{ ...glassCard(s.accent, C), containerType: "inline-size", padding: "var(--summary-card-padding, 1rem 1.25rem)" }}>
          <div style={{ position: "absolute", top: "14px", right: "14px", color: s.accent, opacity: 0.7 }}>
            <s.Icon size={20} strokeWidth={1.5} />
          </div>
          <div style={{ fontSize: "0.55rem", color: C.muted, fontWeight: 700, letterSpacing: "2.5px", fontFamily: "'Courier New', monospace", marginBottom: "6px", paddingRight: "26px" }}>
            {s.label}
          </div>
          <div style={{
            ...summaryCardValue(s.value),
            color: s.accent,
            textShadow: textGlow(s.accent, theme),
          }}>
            {s.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default WorkersSummaryCards;
