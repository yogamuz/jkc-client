import { useState, useEffect } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../../services/siteService";
import { Skeleton } from "../ui/Skeleton";
import Toast from "../ui/Toast";
import {
  useRateConfigColors,
  getInputS,
  getLabelS,
  getIconBtnS,
  glow,
  toDisplay,
  fromDisplay,
  TIER_PRESETS,
} from "./rateConfig.utils";

const RISING_ICONS = [
  { value: "merah", label: "MERAH" },
  { value: "emas", label: "EMAS" },
  { value: "ungu", label: "UNGU" },
  { value: "biru", label: "BIRU" },
  { value: "hijau", label: "HIJAU" },
  { value: "coklat", label: "COKLAT" },
];

const MAX_PACKAGES = 20; // sama dengan batas di server

const normalize = (list) =>
  (list || []).map((t) => ({
    name: t.name || "",
    price: t.price > 0 ? t.price : 0,
    workerPrice: t.workerPrice > 0 ? t.workerPrice : 0,
    icon: t.icon || "merah",
    tier: t.tier || "",
    isVisible: t.isVisible !== false,
  }));

const RisingTierForm = ({ field = "risingTiers", title = "RISING STAR", showTrophy = true, allowRank = false }) => {
  const C = useRateConfigColors();
  const { theme } = useTheme();
  const inputS = getInputS(C);
  const labelS = getLabelS(C);

  const [tiers, setTiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notif, setNotif] = useState("");

  useEffect(() => {
    let active = true;
    getSiteSettings()
      .then((res) => { if (active) setTiers(normalize(res.data[field])); })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [field]);

  const setTier = (i, key, val) =>
    setTiers((prev) =>
      prev.map((t, idx) => (idx === i ? { ...t, [key]: val } : t)),
    );
  // tier diisi = paket dengan acuan rank, namanya mengikuti rank
  const addRow = (tier = "") =>
    setTiers((prev) => [
      ...prev,
      { name: tier, price: 0, workerPrice: 0, icon: "merah", tier, isVisible: true },
    ]);
  const usedRanks = new Set(tiers.map((t) => t.tier));
  const nextRank = TIER_PRESETS.find((tier) => !usedRanks.has(tier));
  const full = tiers.length >= MAX_PACKAGES;
  const removeRow = (i) =>
    setTiers((prev) => prev.filter((_, idx) => idx !== i));
  const moveRow = (i, dir) =>
    setTiers((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await updateSiteSettings({
        [field]: tiers.map((t) => ({
          ...t,
          price: Number(t.price) || 0,
          workerPrice: Number(t.workerPrice) || 0,
        })),
      });
      setTiers(normalize(res.data[field]));
      setNotif(`Harga ${title} tersimpan`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const iconBtn = (color) => getIconBtnS(C, color);
  const addBtn = {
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
  };

  const COLS = showTrophy ? "1fr 1fr 1fr 110px 70px 120px" : "1fr 1fr 1fr 70px 120px";
  const HEADERS = showTrophy
    ? ["NAMA RANK", "HARGA TOKO (Rp)", "RATE WORKER (Rp)", "WARNA PIALA", "TAMPIL", ""]
    : [allowRank ? "PAKET / RANK" : "NAMA PAKET", "HARGA TOKO (Rp)", "RATE WORKER (Rp)", "TAMPIL", ""];

  return (
    <div
      style={{
        background: C.panel,
        border: `1px solid ${C.border}`,
        overflow: "hidden",
      }}
    >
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
          {title}
        </span>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: "6px" }}>
          {allowRank && (
            <button
              type="button"
              onClick={() => addRow(nextRank)}
              disabled={loading || full || !nextRank}
              title={nextRank ? "Paket dengan acuan rank, tampil seperti kartu Rank" : "Semua rank sudah ditambahkan"}
              style={{ ...addBtn, opacity: loading || full || !nextRank ? 0.4 : 1 }}
            >
              <Plus size={11} strokeWidth={2.5} /> TAMBAH RANK
            </button>
          )}
          <button
            type="button"
            onClick={() => addRow()}
            disabled={loading || full}
            style={{ ...addBtn, opacity: loading || full ? 0.4 : 1 }}
          >
            <Plus size={11} strokeWidth={2.5} /> {showTrophy ? "TAMBAH TIER" : "TAMBAH PAKET"}
          </button>
        </div>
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
        {loading ? (
          <>
            <Skeleton h={34} />
            <Skeleton h={34} />
            <Skeleton h={34} />
          </>
        ) : (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: COLS,
                minWidth: showTrophy ? "650px" : "530px",
                gap: "0.5rem",
              }}
            >
              {HEADERS.map((h, i) => (
                <div key={i} style={{ ...labelS, marginBottom: 0 }}>
                  {h}
                </div>
              ))}
            </div>

            {tiers.length === 0 && (
              <div
                style={{
                  color: C.muted,
                  fontFamily: "monospace",
                  letterSpacing: "3px",
                  fontSize: "0.7rem",
                  padding: "0.5rem 0",
                }}
              >
                BELUM ADA {showTrophy ? "TIER" : "PAKET"} {title}
              </div>
            )}

            {tiers.map((t, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: COLS,
                  minWidth: showTrophy ? "650px" : "530px",
                  gap: "0.5rem",
                  alignItems: "center",
                  opacity: t.isVisible ? 1 : 0.6,
                }}
              >
                {t.tier ? (
                  <select
                    style={{ ...inputS, fontWeight: 900, color: C.yellow, letterSpacing: "1px" }}
                    aria-label={`Rank paket ${i + 1}`}
                    value={t.tier}
                    onChange={(e) => {
                      setTier(i, "tier", e.target.value);
                      setTier(i, "name", e.target.value);
                    }}
                  >
                    {TIER_PRESETS.map((tier) => (
                      <option key={tier} value={tier} disabled={tier !== t.tier && usedRanks.has(tier)}>
                        {tier}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    style={{
                      ...inputS,
                      fontWeight: 900,
                      color: C.yellow,
                      letterSpacing: "1px",
                    }}
                    value={t.name}
                    placeholder={showTrophy ? "REGIONAL" : "Nama paket"}
                    maxLength={40}
                    onChange={(e) => setTier(i, "name", e.target.value)}
                  />
                )}
                <input
                  style={{ ...inputS, color: C.cyan }}
                  type="text"
                  inputMode="numeric"
                  aria-label={`Harga toko paket ${i + 1}`}
                  value={toDisplay(t.price)}
                  placeholder="150.000"
                  onChange={(e) =>
                    setTier(i, "price", fromDisplay(e.target.value))
                  }
                />
                <input
                  style={{ ...inputS, color: C.cyan }}
                  type="text"
                  inputMode="numeric"
                  aria-label={`Rate worker paket ${i + 1}`}
                  value={toDisplay(t.workerPrice)}
                  placeholder="100.000"
                  onChange={(e) =>
                    setTier(i, "workerPrice", fromDisplay(e.target.value))
                  }
                />
                {showTrophy && (
                  <select
                    style={inputS}
                    value={t.icon}
                    onChange={(e) => setTier(i, "icon", e.target.value)}
                  >
                    {RISING_ICONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                )}
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={t.isVisible}
                    onChange={(e) => setTier(i, "isVisible", e.target.checked)}
                  />
                </label>
                <div className="jc-join" style={{ "--jc-join-border": C.border, flexWrap: "nowrap" }}>
                  <button
                    type="button"
                    title="Naik"
                    onClick={() => moveRow(i, -1)}
                    style={iconBtn()}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    title="Turun"
                    onClick={() => moveRow(i, 1)}
                    style={iconBtn()}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    title="Hapus"
                    onClick={() => removeRow(i)}
                    style={iconBtn("#ff6b6b")}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}

            <div
              style={{
                fontSize: "0.62rem",
                color: C.muted,
                fontFamily: "monospace",
                letterSpacing: "0.5px",
              }}
            >
              Harga toko kosong/0 = tampil &quot;Belum tersedia&quot; dan tombol
              order disembunyikan. Harga berlaku untuk semua season.
            </div>

            {error && (
              <div
                style={{
                  fontSize: "0.72rem",
                  color: "#ff6b6b",
                  fontFamily: "'Courier New', monospace",
                }}
              >
                {error}
              </div>
            )}
            <Toast text={notif} onClose={() => setNotif("")} />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: saving ? "transparent" : C.yellow,
                  border: `1px solid ${saving ? C.muted : C.yellow}`,
                  color: saving ? C.muted : "#000",
                  padding: "0.5rem 1.75rem",
                  fontWeight: 900,
                  fontSize: "0.8rem",
                  cursor: saving ? "not-allowed" : "pointer",
                  fontFamily: "'Courier New', monospace",
                  letterSpacing: "2px",
                  boxShadow: saving
                    ? "none"
                    : glow(theme, `0 0 16px ${C.yellow}40`),
                }}
              >
                {saving ? "MENYIMPAN..." : "Save"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RisingTierForm;
