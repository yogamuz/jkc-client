import {
  ShoppingBag,
  TrendingUp,
  Users,
  DollarSign,
  Wallet,
  EyeOff,
} from "lucide-react";
import { Skeleton } from "../ui/Skeleton";
import { glow, glassCard, fmtRp } from "./dashboard.utils";

const StatCards = ({ C, theme, dashboard, loading, isOwner }) => {
  const STATS = [
    {
      label: "TOTAL SEASON",
      value: loading ? <Skeleton w="60%" h={26} /> : (dashboard?.totalSeason ?? "—"),
      accent: C.yellow,
      Icon: ShoppingBag,
    },
    {
      label: "TOTAL ORDER",
      value: loading ? <Skeleton w="60%" h={26} /> : (dashboard?.totalOrder ?? "—"),
      accent: C.cyan,
      Icon: TrendingUp,
    },
    {
      label: "TOTAL WORKER",
      value: loading ? <Skeleton w="60%" h={26} /> : (dashboard?.totalWorker ?? "—"),
      accent: C.magenta,
      Icon: Users,
    },
    {
      label: "TOTAL INCOME",
      value: !isOwner
        ? "••••••"
        : loading
          ? <Skeleton w="60%" h={26} />
          : fmtRp(dashboard?.totalOmset),
      accent: C.green,
      Icon: Wallet,
      sensitive: true,
    },
    {
      label: "TOTAL SALARY",
      value: !isOwner
        ? "••••••"
        : loading
          ? <Skeleton w="60%" h={26} />
          : fmtRp(dashboard?.totalGaji),
      accent: C.magenta,
      Icon: Users,
      sensitive: true,
    },
    {
      label: "TOTAL PROFIT",
      value: !isOwner
        ? "••••••"
        : loading
          ? <Skeleton w="60%" h={26} />
          : fmtRp(dashboard?.totalProfit),
      accent: C.yellow,
      Icon: DollarSign,
      sensitive: true,
    },
  ];

  return (
    <div
      className="dash-stats"
      style={{
        gap: "1rem",
        marginBottom: "2rem",
        position: "relative",
        zIndex: 1,
      }}
    >
      {STATS.map((s) => (
        <div
          key={s.label}
          style={{ ...glassCard(s.accent, C), containerType: "inline-size" }}
        >
          <div
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              color: s.accent,
              opacity: 0.7,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {!isOwner && s.sensitive && (
              <EyeOff
                size={15}
                strokeWidth={1.5}
                title="Disembunyikan — hanya owner yang bisa melihat"
                style={{ cursor: "not-allowed", opacity: 0.85 }}
              />
            )}
            <s.Icon size={20} strokeWidth={1.5} />
          </div>
          <div
            style={{
              fontSize: "0.55rem",
              color: C.mutedAlt,
              fontWeight: 700,
              letterSpacing: "2.5px",
              fontFamily: "'Courier New', monospace",
              marginBottom: "8px",
            }}
          >
            {s.label}
          </div>
          <div
            style={{
              fontSize:
                typeof s.value === "string" && s.value.startsWith("Rp")
                  ? "clamp(0.75rem, 9.5cqw, 1.5rem)"
                  : "clamp(1.4rem, 5vw, 2.2rem)",
              fontWeight: 900,
              color: s.accent,
              fontFamily: "'Courier New', monospace",
              lineHeight: 1,
              whiteSpace: "nowrap",
              letterSpacing:
                typeof s.value === "string" && s.value.startsWith("Rp")
                  ? "-0.5px"
                  : "-2px",
              textShadow: glow(theme, `0 0 20px ${s.accent}60`),
            }}
          >
            {s.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatCards;
