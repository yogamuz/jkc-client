import Section from "./Section";
import VBarChart from "./VBarChart";
import HBarChart from "./HBarChart";
import DonutChart from "./DonutChart";
import MarginRateSection from "./MarginRateSection";
import { fmtRp, getPalette, getColorAt } from "./analytics.utils";

const FULL = { gridColumn: "1 / -1" };

const OverviewTab = ({
  C,
  theme,
  gridStyle,
  summary,
  trendDaily,
  trendMonthly,
  byCategory,
  byPayment,
  byStatus,
}) => {
  const PALETTE = getPalette(C);
  const colorAt = getColorAt(PALETTE);

  return (
    <div style={gridStyle}>
      <Section title="TREND OMSET — 30 HARI TERAKHIR" accent={C.yellow} style={FULL}>
        <VBarChart data={trendDaily} height={190} />
      </Section>

      <Section title="TREND OMSET — PER BULAN" accent={C.yellow}>
        <VBarChart data={trendMonthly} height={170} rotateLabels={false} />
      </Section>

      <Section title="OMSET PER KATEGORI" accent={C.cyan}>
        <HBarChart
          data={byCategory}
          valueKey="value"
          labelKey="label"
          colorFn={(i) => colorAt(i)}
          formatVal={fmtRp}
        />
        <DonutChart
          slices={byCategory.map((d, i) => ({
            label: d.label,
            value: d.value,
            color: colorAt(i),
          }))}
        />
      </Section>

      <Section title="ORDER PER METODE BAYAR" accent={C.cyan}>
        <HBarChart
          data={byPayment}
          valueKey="value"
          labelKey="label"
          colorFn={(i) => colorAt(i)}
          formatVal={(v) => `${v} order`}
        />
        <DonutChart
          slices={byPayment.map((d, i) => ({
            label: d.label,
            value: d.value,
            color: colorAt(i),
          }))}
        />
      </Section>

      <Section title="STATUS ORDER" accent={C.magenta}>
        <DonutChart slices={byStatus} />
        <HBarChart
          data={byStatus}
          valueKey="value"
          labelKey="label"
          colorFn={(i) => byStatus[i]?.color}
          formatVal={(v) => `${v} order`}
        />
      </Section>

      <MarginRateSection C={C} theme={theme} summary={summary} style={FULL} />
    </div>
  );
};

export default OverviewTab;
