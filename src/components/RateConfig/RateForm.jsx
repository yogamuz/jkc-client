import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useTheme } from "../../context/ThemeContext"; // sesuaikan path
import {
  useRateConfigColors,
  getInputS,
  getLabelS,
  glow,
  TIER_PRESETS,
  emptyRate,
  RATE_HEADERS,
  toDisplay,
  fromDisplay,
} from "./rateConfig.utils";




const RateForm = ({
  seasonId,
  onSaved,
  updateRates,
  updateSeason,
  currentAdminFee = 0,
  currentRates = [],
  loading,
  section = "joki",
}) => {
  const C = useRateConfigColors();
  const { theme } = useTheme();
  const inputS = getInputS(C);
  const labelS = getLabelS(C);

  const svc = section === "jokgen"
    ? { key: "jokgen", rateKey: "rate_store_jokgen", workerKey: "rate_worker_jokgen" }
    : { key: "joki", rateKey: "rate_store_joki", workerKey: "rate_worker_joki" };
  const headers = [RATE_HEADERS[0], RATE_HEADERS[svc.key === "joki" ? 1 : 2],
    RATE_HEADERS[svc.key === "joki" ? 3 : 4], RATE_HEADERS[5]];
  const gridTemplateColumns = "100px minmax(100px, 1fr) minmax(100px, 1fr) 84px";

  const [rates, setRates] = useState(() => {
    if (currentRates.length > 0) {
      const existingTiers = new Set(currentRates.map((r) => r.tier));
      if (existingTiers.has("GRANDMASTER")) existingTiers.add("GM");
      const mapped = currentRates.map((r) => ({
        tier: r.tier,
        rate_store_joki: r.rate_store_joki || 0,
        rate_store_jokgen: r.rate_store_jokgen || 0,
        rate_worker_joki: r.rate_worker_joki || 0,
        rate_worker_jokgen: r.rate_worker_jokgen || 0,
        promos: (r.promos || []).map((p) => ({
          service: p.service || "joki",
          buyQty: p.buyQty || 0,
          bonusQty: p.bonusQty || 0,
          price: p.price || 0,
        })),
      }));
      const extra = TIER_PRESETS.filter((t) => !existingTiers.has(t)).map(
        (tier) => ({ ...emptyRate(), tier }),
      );
      return [
        ...extra.filter((r) => r.tier === "GM"),
        ...mapped,
        ...extra.filter((r) => r.tier !== "GM"),
      ];
    }
    return TIER_PRESETS.map((tier) => ({ ...emptyRate(), tier }));
  });
  const [note, setNote] = useState("");

  // ── Admin fee — terpisah dari rates, owner-only, tidak snapshot per tier ──
  const [adminFeeDisplay, setAdminFeeDisplay] = useState(
    toDisplay(currentAdminFee),
  );
  const [adminFeeSaving, setAdminFeeSaving] = useState(false);

  const setRate = (i, field, val) =>
    setRates((prev) => {
      const next = [...prev];
      next[i] = {
        ...next[i],
        [field]: field === "tier" ? val.toUpperCase() : Number(val) || 0,
      };
      return next;
    });

  const addRow = () => setRates((prev) => [...prev, emptyRate()]);
  const removeRow = (i) =>
    setRates((prev) => prev.filter((_, idx) => idx !== i));

  // step: -1 = naik, 1 = turun
  const moveRow = (i, step) =>
    setRates((prev) => {
      const j = i + step;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  // service: "joki" (Joki Rank) atau "jokgen" (Joki Gendong)
  const addPromo = (i, service = "joki") =>
    setRates((prev) => {
      const next = [...prev];
      next[i] = {
        ...next[i],
        promos: [
          ...(next[i].promos || []),
          { service, buyQty: 10, bonusQty: 1, price: 0 },
        ],
      };
      return next;
    });

  const setPromo = (i, j, field, val) =>
    setRates((prev) => {
      const next = [...prev];
      const promos = [...(next[i].promos || [])];
      promos[j] = { ...promos[j], [field]: Number(val) || 0 };
      next[i] = { ...next[i], promos };
      return next;
    });

  const removePromo = (i, j) =>
    setRates((prev) => {
      const next = [...prev];
      next[i] = {
        ...next[i],
        promos: (next[i].promos || []).filter((_, idx) => idx !== j),
      };
      return next;
    });

  const handleSave = async () => {
    const valid = rates
      .filter((r) => r.tier.trim())
      .map((r) => ({
        ...r,
        promos: (r.promos || []).filter((p) => p.buyQty > 0 && p.bonusQty > 0),
      }));
    if (!valid.length) return;
    if (await updateRates(seasonId, { rates: valid, note })) {
      setNote("");
      onSaved("rate");
    }
  };

  const handleSaveAdminFee = async () => {
    if (!updateSeason) return;
    setAdminFeeSaving(true);
    try {
      if (await updateSeason(seasonId, { adminFee: fromDisplay(adminFeeDisplay) })) {
        onSaved();
      }
    } finally {
      setAdminFeeSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* ── FEE ADMIN / ID — terpisah, tidak terikat tier ── */}
      <div
        hidden={section !== "settings"}
        style={{
          background: C.panel2,
          border: `1px solid ${C.border}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            borderBottom: `1px solid ${C.border}`,
            padding: "0.65rem 1.25rem",
            background: "rgba(0,229,255,0.04)",
          }}
        >
          <span
            style={{
              fontSize: "0.62rem",
              fontWeight: 900,
              letterSpacing: "3px",
              color: C.cyan,
              fontFamily: "'Courier New', monospace",
            }}
          >
            FEE ADMIN / ID
          </span>
        </div>
        <div
          style={{
            padding: "1.25rem",
            display: "flex",
            alignItems: "flex-end",
            gap: "0.75rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: "200px" }}>
            <label style={labelS}>FEE PER ID (Rp)</label>
            <input
              style={{ ...inputS, color: C.cyan }}
              type="text"
              inputMode="numeric"
              value={adminFeeDisplay}
              placeholder="5.000"
              onChange={(e) =>
                setAdminFeeDisplay(toDisplay(fromDisplay(e.target.value)))
              }
            />
          </div>
          <button
            onClick={handleSaveAdminFee}
            disabled={adminFeeSaving || !updateSeason}
            style={{
              background: adminFeeSaving ? "transparent" : C.cyan,
              border: `1px solid ${adminFeeSaving ? C.muted : C.cyan}`,
              color: adminFeeSaving ? C.muted : "#000",
              padding: "0.55rem 1.5rem",
              fontWeight: 900,
              fontSize: "0.75rem",
              cursor: adminFeeSaving ? "not-allowed" : "pointer",
              fontFamily: "'Courier New', monospace",
              letterSpacing: "1.5px",
              boxShadow: adminFeeSaving
                ? "none"
                : glow(theme, `0 0 14px ${C.cyan}40`),
            }}
          >
            {adminFeeSaving ? "MENYIMPAN..." : "SIMPAN FEE"}
          </button>
          <div
            style={{
              fontSize: "0.62rem",
              color: C.muted,
              fontFamily: "monospace",
              letterSpacing: "0.5px",
              flexBasis: "100%",
            }}
          >
            Berlaku langsung untuk order baru & yang diedit. Admin hanya input
            jumlah ID, fee dihitung otomatis dari nilai ini.
          </div>
        </div>
      </div>

      {/* ── Rate per tier — form asli ── */}
      <div
        hidden={section === "settings"}
        style={{
          background: C.panel2,
          border: `1px solid ${C.border}`,
          overflow: "hidden",
        }}
      >
        {/* header */}
        <div
          style={{
            borderBottom: `1px solid ${C.border}`,
            padding: "0.65rem 1.25rem",
            background: "rgba(255,230,0,0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: "0.62rem",
              fontWeight: 900,
              letterSpacing: "3px",
              color: C.yellow,
              fontFamily: "'Courier New', monospace",
            }}
          >
            SET RATE BARU
          </span>
          <button
            onClick={addRow}
            style={{
              background: "transparent",
              border: `1px solid ${C.cyan}`,
              color: C.cyan,
              padding: "3px 10px",
              fontSize: "0.6rem",
              fontWeight: 900,
              letterSpacing: "1.5px",
              cursor: "pointer",
              fontFamily: "'Courier New', monospace",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <Plus size={11} strokeWidth={2.5} /> TAMBAH TIER
          </button>
        </div>

        <div
          style={{
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            overflowX: "auto",
          }}
        >
          {/* table header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns,
              minWidth: "408px",
              gap: "0.5rem",
              marginBottom: "2px",
            }}
          >
            {headers.map((h) => (
              <div
                key={h}
                style={{
                  fontSize: "0.55rem",
                  color: C.muted,
                  fontWeight: 900,
                  letterSpacing: "1.5px",
                  fontFamily: "'Courier New', monospace",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {/* rows */}
          {rates.map((r, i) => (
            <div
              key={i}
              style={{
                display: "grid",
                gridTemplateColumns,
                gap: "0.5rem",
                alignItems: "center",
                minWidth: "408px",
              }}
            >
              <input
                style={{
                  ...inputS,
                  fontWeight: 900,
                  color: C.yellow,
                  letterSpacing: "1px",
                }}
                value={r.tier}
                placeholder="EPIC"
                onChange={(e) => setRate(i, "tier", e.target.value)}
              />
              {[svc.rateKey, svc.workerKey].map((field) => (
                <input
                  key={field}
                  style={field === svc.workerKey ? { ...inputS, color: C.cyan } : inputS}
                  type="text"
                  inputMode="numeric"
                  value={toDisplay(r[field])}
                  onChange={(e) => setRate(i, field, fromDisplay(e.target.value))}
                />
              ))}
              <div className="jc-join jc-join-fill" style={{ "--jc-join-border": C.border, flexWrap: "nowrap", alignSelf: "stretch", width: "100%" }}>
                <button
                  type="button"
                  title="Naikkan"
                  onClick={() => moveRow(i, -1)}
                  disabled={i === 0}
                  style={{ background: "transparent", border: "none", color: C.muted, cursor: "pointer", padding: "4px", display: "flex", alignItems: "center", opacity: i === 0 ? 0.3 : 1 }}
                >
                  <ArrowUp size={13} strokeWidth={2} />
                </button>
                <button
                  type="button"
                  title="Turunkan"
                  onClick={() => moveRow(i, 1)}
                  disabled={i === rates.length - 1}
                  style={{ background: "transparent", border: "none", color: C.muted, cursor: "pointer", padding: "4px", display: "flex", alignItems: "center", opacity: i === rates.length - 1 ? 0.3 : 1 }}
                >
                  <ArrowDown size={13} strokeWidth={2} />
                </button>
                <button
                  onClick={() => removeRow(i)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: C.muted,
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = C.magenta)}
                  onMouseLeave={(e) => (e.currentTarget.style.color = C.muted)}
                >
                  <Trash2 size={13} strokeWidth={1.5} />
                </button>
              </div>

              {/* promo per tier: Joki Rank di bawah kolom Rank, Joki Gendong di bawah kolom Gendong */}
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "grid",
                  gridTemplateColumns,
                  gap: "0.5rem",
                  alignItems: "start",
                  paddingBottom: "0.6rem",
                  borderBottom: `1px dashed ${C.border}`,
                }}
              >
                <span
                  style={{
                    fontSize: "0.55rem",
                    color: C.muted,
                    fontWeight: 900,
                    letterSpacing: "1.5px",
                    fontFamily: "'Courier New', monospace",
                    paddingTop: "6px",
                  }}
                >
                  PROMO
                </span>

                <div
                  style={{
                    gridColumn: "2 / -1",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                  }}
                >
                  {(r.promos || []).map((p, j) =>
                    (p.service || "joki") !== svc.key ? null : (
                      <div
                        key={j}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <input
                          style={{
                            ...inputS,
                            width: "44px",
                            textAlign: "center",
                          }}
                          type="text"
                          inputMode="numeric"
                          value={p.buyQty}
                          onChange={(e) =>
                            setPromo(
                              i,
                              j,
                              "buyQty",
                              e.target.value.replace(/\D/g, ""),
                            )
                          }
                        />
                        <span
                          style={{ color: C.muted, fontFamily: "monospace" }}
                        >
                          +
                        </span>
                        <input
                          style={{
                            ...inputS,
                            width: "44px",
                            textAlign: "center",
                          }}
                          type="text"
                          inputMode="numeric"
                          value={p.bonusQty}
                          onChange={(e) =>
                            setPromo(
                              i,
                              j,
                              "bonusQty",
                              e.target.value.replace(/\D/g, ""),
                            )
                          }
                        />
                        <span
                          style={{ color: C.muted, fontFamily: "monospace" }}
                        >
                          =
                        </span>
                        <input
                          style={{ ...inputS, width: "80px", color: C.cyan }}
                          type="text"
                          inputMode="numeric"
                          title="Kosong = otomatis (rate × jumlah beli)"
                          value={p.price > 0 ? toDisplay(p.price) : ""}
                          placeholder={toDisplay(
                            (r[svc.rateKey] || 0) * (p.buyQty || 0),
                          )}
                          onChange={(e) =>
                            setPromo(
                              i,
                              j,
                              "price",
                              e.target.value.replace(/\D/g, ""),
                            )
                          }
                        />
                        <button
                          onClick={() => removePromo(i, j)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: C.muted,
                            cursor: "pointer",
                            padding: "2px",
                            display: "flex",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color = C.magenta)
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color = C.muted)
                          }
                        >
                          <Trash2 size={11} strokeWidth={1.5} />
                        </button>
                      </div>
                    ),
                  )}

                  <button
                    onClick={() => addPromo(i, svc.key)}
                    style={{
                      background: "transparent",
                      border: `1px solid ${C.cyan}`,
                      color: C.cyan,
                      padding: "2px 8px",
                      fontSize: "0.55rem",
                      fontWeight: 900,
                      letterSpacing: "1.5px",
                      cursor: "pointer",
                      fontFamily: "'Courier New', monospace",
                      display: "flex",
                      alignItems: "center",
                      gap: "3px",
                    }}
                  >
                    <Plus size={10} strokeWidth={2.5} /> PROMO
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* note */}
          <div style={{ marginTop: "0.25rem" }}>
            <label style={labelS}>CATATAN (opsional)</label>
            <input
              style={inputS}
              value={note}
              placeholder="misal: update rate minggu ke-2 Juni"
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {/* save */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "0.25rem",
            }}
          >
            <button
              onClick={handleSave}
              disabled={loading}
              style={{
                background: loading ? "transparent" : C.yellow,
                border: `1px solid ${loading ? C.muted : C.yellow}`,
                color: loading ? C.muted : "#000",
                padding: "0.5rem 1.75rem",
                fontWeight: 900,
                fontSize: "0.8rem",
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'Courier New', monospace",
                letterSpacing: "2px",
                boxShadow: loading
                  ? "none"
                  : glow(theme, `0 0 16px ${C.yellow}40`),
              }}
            >
              {loading ? "MENYIMPAN..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RateForm;