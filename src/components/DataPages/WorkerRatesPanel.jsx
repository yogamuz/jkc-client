import { useEffect, useState } from "react";
import { cell, tableHeader, tableRow } from "../../constants/dataPage.constants";
import { useTheme } from "../../context/ThemeContext";
import { getWorkerRates } from "../../services/seasonService";
import { getPromos, PROMO_COLOR, TIER_COLORS, TIER_ICONS } from "../Dashboard/dashboard.utils";
import { fmtRp, useWorkersColors } from "./workers.utils";

const WorkerRatesTable = ({ seasonName }) => {
  const C = useWorkersColors();
  const { theme } = useTheme();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getWorkerRates(seasonName, controller.signal)
      .then(({ data, packageRates = [] }) => {
        if (!controller.signal.aborted) setResult({ data, packageRates });
      })
      .catch((err) => { if (!controller.signal.aborted) setResult({ error: err.message }); });
    return () => controller.abort();
  }, [seasonName]);

  const noticeStyle = { padding: "0.75rem 1rem", color: C.muted, fontSize: "0.78rem" };
  if (!result) return <p role="status" style={noticeStyle}>Memuat rate worker…</p>;
  if (result.error) return <p role="alert" style={{ ...noticeStyle, color: C.magenta }}>{result.error}</p>;
  const { data, packageRates } = result;

  return (
    <div style={{ overflowX: "auto" }}>
      {data?.rates.length ? (
        <table style={{ width: "100%", minWidth: "360px", borderCollapse: "collapse" }}>
          <caption style={{ ...noticeStyle, textAlign: "left" }}>{data.seasonName}</caption>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["TIER", "JOKI RANK / BINTANG", "JOKI GENDONG / BINTANG"].map((label) => (
                <th key={label} scope="col" style={{ ...tableHeader(C), color: C.cyan }}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rates.map((rate, index) => {
              const tier = rate.tier?.trim().toUpperCase();
              const rankKey = tier === "GRANDMASTER" ? "GM" : tier;
              const accent = TIER_COLORS[rankKey] || C.yellow;
              const icon = TIER_ICONS[rankKey];
              const rateColor = theme === "light" ? `color-mix(in srgb, ${accent} 45%, ${C.text})` : accent;
              const promoColor = theme === "light" ? PROMO_COLOR.light : PROMO_COLOR.dark;
              const services = [["joki", rate.rate_worker_joki], ["jokgen", rate.rate_worker_jokgen]];
              return (
                <tr key={rate.tier} style={{ ...tableRow(index, C), background: `${accent}${theme === "light" ? "14" : "28"}` }}>
                  <td style={{ ...cell(true, C), borderLeft: `3px solid ${accent}`, color: theme === "light" ? C.text : accent }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
                      {icon && <img src={icon} alt="" width={22} height={22} style={{ objectFit: "contain" }} />}
                      {rate.tier}
                    </span>
                  </td>
                  {services.map(([service, amount]) => (
                    <td key={service} style={{ ...cell(true, C), color: rateColor }}>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem" }}>
                        <span>{fmtRp(amount)}</span>
                        {getPromos(rate, service).map((promo, index) => (
                          <span key={`${promo.buyQty}-${promo.bonusQty}-${index}`} title={`Bonus ${promo.bonusQty} bintang`}
                            style={{ color: promoColor, border: `1px solid ${promoColor}`, padding: "2px 5px", fontSize: "0.6rem" }}>
                            PROMO {promo.buyQty}+{promo.bonusQty}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p role="status" style={noticeStyle}>
          {seasonName ? `Belum ada rate worker untuk ${seasonName}.` : "Belum ada rate worker untuk season aktif."}
        </p>
      )}
      {packageRates.length > 0 && (
        <table style={{ width: "100%", minWidth: "360px", borderCollapse: "collapse", marginTop: "0.75rem" }}>
          <caption style={{ ...noticeStyle, textAlign: "left" }}>Rate paket untuk semua season</caption>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {["KATEGORI", "PAKET", "RATE WORKER / PAKET"].map((label) => (
                <th key={label} scope="col" style={{ ...tableHeader(C), color: C.cyan }}>{label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {packageRates.map(({ category, name, workerPrice }, index) => (
              <tr key={`${category}-${name}-${index}`} style={tableRow(index, C)}>
                <td style={cell(true, C)}>{category}</td>
                <td style={cell(true, C)}>{name}</td>
                <td style={cell(true, C)}>{fmtRp(workerPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const WorkerRatesPanel = ({ seasonName = "" }) => {
  const C = useWorkersColors();
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}
      style={{ background: C.panel, border: `1px solid ${C.cyan}60` }}>
      <summary style={{ padding: "0.75rem 1rem", cursor: "pointer", color: C.cyan, fontWeight: 900, fontSize: "0.8rem" }}>
        Lihat Rate Worker
      </summary>
      {open && <WorkerRatesTable key={seasonName} seasonName={seasonName} />}
    </details>
  );
};

export default WorkerRatesPanel;
