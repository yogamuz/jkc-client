import { SlidersHorizontal, ArrowRight, ExternalLink } from "lucide-react";
import {
  TIER_COLORS,
  TIER_ICONS,
  PROMO_COLOR,
  getPromos,
  fmtRp,
} from "./dashboard.utils";

const ActiveRatesPanel = ({ C, theme, activeSeason, onNavigate }) => {
  const activeRates =
    activeSeason?.rateHistory?.length > 0
      ? [...activeSeason.rateHistory].sort(
          (a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate),
        )[0]
      : null;
  // Langsung ke halaman harga, tidak lewat halaman link, jadi tidak terhitung di Analytics LINK
  const pricelistPath = activeSeason?.isActive
    ? `/pricelist-${encodeURIComponent(activeSeason.name.toLowerCase())}`
    : "/pricelist";

  return (
    <div
      style={{
        background: C.panel2,
        border: `1px solid ${C.border}`,
        overflow: "hidden",
        position: "relative",
        zIndex: 1,
        marginBottom: "1.5rem",
      }}
    >
      <div
        style={{
          borderBottom: `1px solid ${C.border}`,
          padding: "0.65rem 1.25rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <span
          style={{
            fontSize: "0.6rem",
            fontWeight: 900,
            letterSpacing: "3px",
            color: C.yellow,
            fontFamily: "'Courier New', monospace",
          }}
        >
          RATE AKTIF — {activeSeason?.name || "—"}
          {activeRates && (
            <span
              style={{
                color: C.muted,
                marginLeft: "12px",
                letterSpacing: "1px",
              }}
            >
              berlaku sejak{" "}
              {new Date(activeRates.effectiveDate).toLocaleDateString(
                "en-GB",
                { day: "2-digit", month: "short", year: "numeric" },
              )}
            </span>
          )}
        </span>
        <div className="jc-join" style={{ "--jc-join-border": C.border, flexShrink: 0 }}>
          <a
            href={pricelistPath}
            target="_blank"
            rel="noopener noreferrer"
            title="Buka pricelist di tab baru"
            style={{
              "--jc-join-border": "transparent", // tanpa garis pemisah
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              color: C.cyan,
              padding: "4px 12px",
              fontSize: "0.6rem",
              fontWeight: 900,
              letterSpacing: "2px",
              fontFamily: "'Courier New', monospace",
              textDecoration: "none",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(0,229,255,0.08)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <ExternalLink size={11} strokeWidth={2} aria-hidden="true" />
            PRICELIST
          </a>
          {onNavigate && (
            <button
              onClick={() => onNavigate("rates")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                background: "transparent",
                border: `1px solid ${C.yellow}`,
                color: C.yellow,
                padding: "4px 12px",
                cursor: "pointer",
                fontSize: "0.6rem",
                fontWeight: 900,
                letterSpacing: "2px",
                fontFamily: "'Courier New', monospace",
                flexShrink: 0,
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,230,0,0.08)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <SlidersHorizontal size={11} strokeWidth={2} />
              UBAH RATE
              <ArrowRight size={11} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {!activeRates ? (
        <div
          style={{
            padding: "2rem",
            textAlign: "center",
            color: C.muted,
            fontFamily: "monospace",
            letterSpacing: "3px",
            fontSize: "0.72rem",
          }}
        >
          {onNavigate ? "BELUM ADA RATE - SET DI RATE CONFIG" : "BELUM ADA RATE AKTIF"}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              borderCollapse: "collapse",
              width: "100%",
              minWidth: "500px",
            }}
          >
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                {[
                  "TIER",
                  "HARGA JOKI RANK",
                  "HARGA JOKI GENDONG",
                  "GAJI WORKER RANK",
                  "GAJI WORKER GENDONG",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "0.6rem 1.25rem",
                      textAlign: "left",
                      fontSize: "0.58rem",
                      fontWeight: 900,
                      letterSpacing: "2px",
                      color: C.muted,
                      fontFamily: "'Courier New', monospace",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeRates.rates.map((r, i) => {
                const tierColor =
                  TIER_COLORS[r.tier?.toUpperCase()] || C.yellow;
                const tierIcon = TIER_ICONS[r.tier?.toUpperCase()];
                return (
                  <tr
                    key={r.tier}
                    style={{
                      borderBottom:
                        i < activeRates.rates.length - 1
                          ? `1px solid ${C.border}`
                          : "none",
                      borderLeft: `3px solid ${tierColor}`,
                      background: `${tierColor}${theme === "light" ? "10" : "28"}`,
                    }}
                  >
                    <td
                      style={{
                        padding: "0.6rem 1.25rem",
                        fontFamily: "'Courier New', monospace",
                        fontWeight: 900,
                        fontSize: "0.82rem",
                        color: tierColor,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {r.tier}
                    </td>
                    <td
                      style={{
                        padding: "0.6rem 1.25rem",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        color: C.text,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {fmtRp(r.rate_store_joki)}
                      <span style={{ color: C.muted, fontSize: "0.65rem" }}>
                        {" "}
                        / ⭐
                      </span>
                      {getPromos(r, "joki").map((p, k) => (
                        <span
                          key={k}
                          style={{
                            marginLeft: "8px",
                            padding: "1px 6px",
                            border: "1px solid currentColor",
                            fontSize: "0.6rem",
                            fontWeight: 900,
                            letterSpacing: "0.5px",
                            color:
                              theme === "light"
                                ? PROMO_COLOR.light
                                : PROMO_COLOR.dark,
                          }}
                        >
                          PROMO {p.buyQty}+{p.bonusQty}
                          {p.price > 0 ? ` = ${fmtRp(p.price)}` : ""}
                        </span>
                      ))}
                    </td>
                    <td
                      style={{
                        padding: "0.6rem 1.25rem",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        color: C.text,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {fmtRp(r.rate_store_jokgen)}
                      <span style={{ color: C.muted, fontSize: "0.65rem" }}>
                        {" "}
                        / ⭐
                      </span>
                      {getPromos(r, "jokgen").map((p, k) => (
                        <span
                          key={k}
                          style={{
                            marginLeft: "8px",
                            padding: "1px 6px",
                            border: "1px solid currentColor",
                            fontSize: "0.6rem",
                            fontWeight: 900,
                            letterSpacing: "0.5px",
                            color:
                              theme === "light"
                                ? PROMO_COLOR.light
                                : PROMO_COLOR.dark,
                          }}
                        >
                          PROMO {p.buyQty}+{p.bonusQty}
                          {p.price > 0 ? ` = ${fmtRp(p.price)}` : ""}
                        </span>
                      ))}
                    </td>
                    <td
                      style={{
                        padding: "0.6rem 1.25rem",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        color: C.cyan,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {fmtRp(r.rate_worker_joki)}
                      <span style={{ color: C.muted, fontSize: "0.65rem" }}>
                        {" "}
                        / ⭐
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "0.6rem 1.25rem",
                        fontFamily: "monospace",
                        fontSize: "0.8rem",
                        color: C.cyan,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "0.5rem",
                        }}
                      >
                        <span>
                          {fmtRp(r.rate_worker_jokgen)}
                          <span
                            style={{ color: C.muted, fontSize: "0.65rem" }}
                          >
                            {" "}
                            / ⭐
                          </span>
                        </span>
                        {tierIcon && (
                          <img
                            src={tierIcon}
                            alt={r.tier}
                            style={{
                              width: 20,
                              height: 20,
                              objectFit: "cover",
                              borderRadius: "4px",
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ActiveRatesPanel;
