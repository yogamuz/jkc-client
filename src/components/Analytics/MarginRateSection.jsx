import { glow } from "../../constants/dataPage.constants";
import Section from "./Section";
import Empty from "./Empty";
import { fmtRp } from "./analytics.utils";

const MarginRateSection = ({ C, theme, summary, style }) => (
  <Section title="MARGIN RATE" accent={C.green} style={style}>
    {summary && summary.totalOmset > 0 ? (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
        }}
      >
        {[
          { label: "OMSET", value: summary.totalOmset, color: C.cyan },
          {
            label: "GAJI WORKER",
            value: summary.totalGajiWorker,
            color: C.magenta,
          },
          {
            label: "PROFIT",
            value: summary.profitBersih,
            color: C.green,
          },
        ].map((row) => (
          <div key={row.label}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "6px",
              }}
            >
              <span
                style={{
                  fontSize: "0.85rem",
                  fontFamily: "monospace",
                  color: C.muted,
                  letterSpacing: "1px",
                }}
              >
                {row.label}
              </span>
              <span
                style={{
                  fontSize: "0.85rem",
                  fontFamily: "monospace",
                  fontWeight: 700,
                  color: row.color,
                }}
              >
                {((row.value / summary.totalOmset) * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ background: C.trackBg, height: "20px" }}>
              <div
                style={{
                  height: "100%",
                  width: `${(row.value / summary.totalOmset) * 100}%`,
                  background: row.color,
                  boxShadow: glow(theme, `0 0 6px ${row.color}50`),
                  transition: "width 0.4s ease",
                }}
              />
            </div>
            <div
              style={{
                fontSize: "0.9rem",
                fontFamily: "monospace",
                fontWeight: 700,
                color: row.color,
                marginTop: "6px",
              }}
            >
              {fmtRp(row.value)}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <Empty />
    )}
  </Section>
);

export default MarginRateSection;
