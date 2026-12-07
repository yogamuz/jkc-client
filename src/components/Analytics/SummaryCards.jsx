import { TrendingUp, ShoppingBag, User, DollarSign } from "lucide-react";
import StatCard from "./StatCard";
import { fmtRp } from "./analytics.utils";

const SummaryCards = ({ C, summary, trends }) => (
  <div
    className="summary-stat-grid"
    style={{
      display: "grid",
      gridTemplateColumns: "var(--summary-stat-columns, repeat(auto-fit, minmax(min(100%, 150px), 1fr)))",
      gap: "var(--summary-stat-gap, 1rem)",
      marginBottom: "1.5rem",
      position: "relative",
      zIndex: 1,
    }}
  >
    <StatCard
      label="TOTAL ORDER"
      value={summary?.totalOrder ?? "—"}
      accent={C.yellow}
      Icon={ShoppingBag}
      trend={trends.order}
    />
    <StatCard
      label="OMSET"
      value={summary ? fmtRp(summary.totalOmset) : "—"}
      accent={C.cyan}
      Icon={TrendingUp}
      trend={trends.omset}
    />
    <StatCard
      label="GAJI WORKER"
      value={summary ? fmtRp(summary.totalGajiWorker) : "—"}
      accent={C.magenta}
      Icon={User}
      trend={trends.gaji}
    />
    <StatCard
      label="PROFIT"
      value={summary ? fmtRp(summary.profitBersih) : "—"}
      accent={C.green}
      Icon={DollarSign}
      trend={trends.profit}
    />
  </div>
);

export default SummaryCards;
