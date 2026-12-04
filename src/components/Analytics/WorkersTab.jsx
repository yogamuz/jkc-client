import Section from "./Section";
import HBarChart from "./HBarChart";
import WorkerDetailTable from "./WorkerDetailTable";
import { fmtRp } from "./analytics.utils";

const FULL = { gridColumn: "1 / -1" };

const WorkersTab = ({ C, gridStyle, workerSummary, topWorkers, unpaidWorkers }) => (
  <div style={gridStyle}>
    <Section title="LEADERBOARD GAJI WORKER" accent={C.yellow}>
      <HBarChart
        data={topWorkers.map((w) => ({
          label: w.name,
          value: w.totalEarned,
        }))}
        valueKey="value"
        labelKey="label"
        colorFn={(i) =>
          i === 0
            ? C.yellow
            : i === 1
              ? "#C0C0C0"
              : i === 2
                ? "#CD7F32"
                : C.muted
        }
        formatVal={fmtRp}
      />
    </Section>

    <Section title="ORDER COUNT PER WORKER" accent={C.cyan}>
      <HBarChart
        data={[...(workerSummary || [])]
          .sort((a, b) => b.orderCount - a.orderCount)
          .slice(0, 10)
          .map((w) => ({ label: w.name, value: w.orderCount }))}
        valueKey="value"
        labelKey="label"
        colorFn={() => C.cyan}
        formatVal={(v) => `${v} order`}
      />
    </Section>

    <Section title="WORKER BELUM DIBAYAR" accent={C.magenta} style={FULL}>
      {unpaidWorkers.length === 0 ? (
        <div
          style={{
            fontSize: "0.7rem",
            fontFamily: "monospace",
            color: C.green,
            letterSpacing: "1.5px",
          }}
        >
          ✓ SEMUA SUDAH DIBAYAR
        </div>
      ) : (
        <HBarChart
          data={unpaidWorkers.map((w) => ({
            label: w.name,
            value: w.totalUnpaid,
          }))}
          valueKey="value"
          labelKey="label"
          colorFn={() => C.magenta}
          formatVal={fmtRp}
        />
      )}
    </Section>

    <Section title="DETAIL SEMUA WORKER" accent={C.cyan} style={FULL}>
      <WorkerDetailTable C={C} workerSummary={workerSummary} />
    </Section>
  </div>
);

export default WorkersTab;
