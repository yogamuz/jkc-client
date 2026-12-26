import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Trash2 } from "lucide-react";
import { createPortal } from "react-dom";
import ConfirmModal from "../components/ui/ConfirmModal";
import { useDataPageColors, glow } from "../constants/dataPage.constants";
import { useTheme } from "../context/ThemeContext";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import SlidingIndicator from "../components/ui/SlidingIndicator";
import Section from "../components/Analytics/Section";
import TrendChart from "../components/Analytics/TrendChart";
import Empty from "../components/Analytics/Empty";
import { summaryCardValue } from "../components/ui/summaryCard.styles";
import { getLinkClickStats, getSiteSettings, resetLinkClickStats } from "../services/siteService";
import { getLinkAccentColor } from "../constants/linkAccents";
import { Skeleton } from "../components/ui/Skeleton";

// Semua tanggal dari server berupa "YYYY-MM-DD" (WIB). Dihitung sebagai tanggal UTC
// supaya tidak bergeser karena zona waktu browser.
const toDate = (s) => new Date(`${s}T00:00:00Z`);
const toKey = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const weekStart = (d) => addDays(d, -((d.getUTCDay() + 6) % 7)); // Senin

const fmtDate = (d, opts) => d.toLocaleDateString("id-ID", { timeZone: "UTC", ...opts });

const GRANS = {
  day: {
    label: "HARIAN",
    count: 30,
    unit: "HARI",
    keyOf: (d) => toKey(d),
    prev: (d) => addDays(d, -1),
    start: (d) => d,
    short: (d) => fmtDate(d, { day: "numeric", month: "short" }),
    full: (d) => fmtDate(d, { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
  },
  week: {
    label: "MINGGUAN",
    count: 12,
    unit: "MINGGU",
    keyOf: (d) => toKey(weekStart(d)),
    prev: (d) => addDays(d, -7),
    start: weekStart,
    short: (d) => fmtDate(d, { day: "numeric", month: "short" }),
    full: (d) =>
      `${fmtDate(d, { day: "numeric", month: "short" })} – ${fmtDate(addDays(d, 6), { day: "numeric", month: "short", year: "numeric" })}`,
  },
  month: {
    label: "BULANAN",
    count: 12,
    unit: "BULAN",
    keyOf: (d) => toKey(d).slice(0, 7),
    prev: (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)),
    start: (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)),
    short: (d) => fmtDate(d, { month: "short", year: "2-digit" }),
    full: (d) => fmtDate(d, { month: "long", year: "numeric" }),
  },
};

// Inisial untuk tombol tanpa ikon: pricelist -> "PL", lainnya huruf depan 2 kata pertama
const initialsOf = (label = "", type) => {
  if (type === "pricelist") return "PL";
  const words = label.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
};

const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

// Ikon kecil tombol (gambar ikon tombol, atau lingkaran inisial dengan warna tombol)
const LinkBadge = ({ meta, size = 22 }) =>
  meta.iconUrl ? (
    <img
      src={meta.iconUrl}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: `1px solid ${meta.color}` }}
    />
  ) : (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        display: "inline-grid",
        placeItems: "center",
        border: `1px solid ${meta.color}`,
        background: `${meta.color}22`,
        color: meta.color,
        fontSize: size * 0.4,
        fontWeight: 900,
        letterSpacing: 0,
        lineHeight: 1,
        fontFamily: "'Courier New', monospace",
      }}
    >
      {meta.initials}
    </span>
  );

const LinkClicksPage = () => {
  const C = useDataPageColors();
  const { theme } = useTheme();

  const [gran, setGran] = useState("day");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const [siteLinks, setSiteLinks] = useState([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg] = useState("");
  const isLight = theme === "light";

  // Ikon & warna tiap tombol diambil dari pengaturan halaman link.
  // Kalau gagal dimuat, halaman tetap jalan dengan warna netral + inisial.
  useEffect(() => {
    let active = true;
    getSiteSettings()
      .then((res) => { if (active) setSiteLinks(res.data?.links || []); })
      .catch(() => {});
    return () => { active = false; };
  }, [tick]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getLinkClickStats(366, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) setData(res.data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [tick]);

  // periods: periode terbaru di depan, masing-masing berisi klik per tombol
  const { periods, labels } = useMemo(() => {
    if (!data) return { periods: [], labels: [] };
    const g = GRANS[gran];
    const byPeriod = {};
    const totalsByLabel = {};
    for (const r of data.rows) {
      const key = g.keyOf(toDate(r.day));
      byPeriod[key] ??= {};
      byPeriod[key][r.label] = (byPeriod[key][r.label] || 0) + r.clicks;
    }

    const out = [];
    let cur = g.start(toDate(data.to));
    for (let i = 0; i < g.count; i++) {
      const counts = byPeriod[g.keyOf(cur)] || {};
      const total = Object.values(counts).reduce((s, v) => s + v, 0);
      Object.entries(counts).forEach(([label, v]) => {
        totalsByLabel[label] = (totalsByLabel[label] || 0) + v;
      });
      out.push({ date: cur, counts, total });
      cur = g.prev(cur);
    }
    const sortedLabels = Object.keys(totalsByLabel).sort((a, b) => totalsByLabel[b] - totalsByLabel[a]);
    return { periods: out, labels: sortedLabels.map((l) => ({ label: l, total: totalsByLabel[l] })) };
  }, [data, gran]);

  const g = GRANS[gran];

  // label -> { color, iconUrl, initials }. Index warna otomatis dihitung dari urutan
  // tombol yang tampil (sama seperti di halaman link).
  const linkMeta = useMemo(() => {
    const map = new Map();
    siteLinks
      .filter((l) => l.isVisible !== false)
      .forEach((l, i) => {
        map.set(l.label, {
          color: getLinkAccentColor(l.accentColor, i, isLight),
          iconUrl: safeUrl(l.iconUrl),
          initials: initialsOf(l.label, l.type),
        });
      });
    return map;
  }, [siteLinks, isLight]);
  const metaOf = (label) => linkMeta.get(label) || { color: C.muted, iconUrl: null, initials: initialsOf(label) };

  const series = useMemo(
    () => [...periods].reverse().map((p) => ({ value: p.total, label: g.short(p.date), fullLabel: g.full(p.date) })),
    [periods, g],
  );

  const stats = useMemo(() => {
    if (!periods.length) return null;
    const total = periods.reduce((s, p) => s + p.total, 0);
    const peak = periods.reduce((a, b) => (b.total > a.total ? b : a));
    return { total, avg: total / periods.length, peak };
  }, [periods]);

  const btn = (active, color) => ({
    background: "transparent",
    border: `1px solid ${active ? color : C.border}`,
    color: active ? "#000" : C.muted,
    padding: "6px 14px",
    fontSize: "0.65rem",
    fontWeight: 900,
    letterSpacing: "1.5px",
    cursor: "pointer",
    fontFamily: "'Courier New', monospace",
    boxShadow: active ? glow(theme, `0 0 10px ${color}40`) : "none",
  });

  const statBox = (label, value, color) => (
    <div
      className="summary-stat-card"
      style={{
        background: C.panel2,
        border: `1px solid ${color}30`,
        padding: "var(--summary-card-padding, 0.9rem 1.1rem)",
        minWidth: 0,
        containerType: "inline-size",
      }}
    >
      <div
        style={{
          fontSize: "0.58rem",
          color: C.mutedAlt,
          fontWeight: 700,
          letterSpacing: "2.5px",
          fontFamily: "monospace",
          marginBottom: "6px",
        }}
      >
        {label}
      </div>
      <div style={{ ...summaryCardValue(value, { compact: true }), color }}>{value}</div>
    </div>
  );

  const th = (align = "right") => ({
    padding: "10px 14px",
    color: C.yellow,
    fontWeight: 900,
    letterSpacing: "1.5px",
    textAlign: align,
    whiteSpace: "nowrap",
    background: C.bg,
  });
  const td = (align = "right", extra) => ({
    padding: "9px 14px",
    color: C.text,
    textAlign: align,
    whiteSpace: "nowrap",
    ...extra,
  });

  const fmtClicks = (v) => `${v.toLocaleString("id-ID")} klik`;
  const allClicks = (data?.rows || []).reduce((sum, r) => sum + r.clicks, 0);

  const handleReset = async () => {
    setResetting(true);
    setError("");
    try {
      await resetLinkClickStats();
      setResetMsg("Data klik berhasil direset. Hitungan dimulai dari 0.");
      setTick((t) => t + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  return (
    <div
      style={{
        padding: "clamp(1rem, 4vw, 2.5rem)",
        background: C.bg,
        minHeight: "100vh",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <CircuitBg />
      <CornerGlow />

      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: "1.5rem",
          flexWrap: "wrap",
          gap: "1rem",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "clamp(2rem, 8vw, 4rem)",
              fontWeight: 900,
              color: C.green,
              margin: 0,
              letterSpacing: "-2px",
              textTransform: "uppercase",
              fontFamily: "'Courier New', monospace",
              lineHeight: 0.9,
              textShadow: glow(theme, `0 0 40px ${C.green}60`),
            }}
          >
            Link
          </h1>
          <div
            style={{
              width: "40px",
              height: "2px",
              background: C.green,
              marginTop: "10px",
              boxShadow: glow(theme, `0 0 10px ${C.green}`),
            }}
          />
        </div>

        <div className="jc-join" style={{ "--jc-join-border": C.border }}>
          <button
            onClick={() => setTick((t) => t + 1)}
            style={{
              background: "transparent",
              border: `1px solid ${C.border}`,
              color: C.text,
              padding: "6px 14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: 700,
              fontSize: "0.7rem",
              letterSpacing: "2px",
              fontFamily: "'Courier New', monospace",
            }}
          >
            <RefreshCw size={13} strokeWidth={2} /> REFRESH
          </button>
          <button
            onClick={() => { setResetMsg(""); setConfirmReset(true); }}
            disabled={resetting || !allClicks}
            style={{
              background: "transparent",
              border: `1px solid ${C.magenta}`,
              color: C.magenta,
              padding: "6px 14px",
              cursor: resetting || !allClicks ? "not-allowed" : "pointer",
              opacity: resetting || !allClicks ? 0.5 : 1,
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontWeight: 700,
              fontSize: "0.7rem",
              letterSpacing: "2px",
              fontFamily: "'Courier New', monospace",
            }}
          >
            <Trash2 size={13} strokeWidth={2} /> RESET
          </button>
        </div>
      </div>

      {/* Periode */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "1.25rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div className="jc-join" style={{ "--jc-join-border": C.border }}>
          <SlidingIndicator color={C.green} />
          {Object.entries(GRANS).map(([key, x]) => (
            <button key={key} aria-pressed={gran === key} onClick={() => setGran(key)} style={btn(gran === key, C.green)}>
              {x.label}
            </button>
          ))}
        </div>
        <span style={{ fontFamily: "monospace", fontSize: "0.62rem", color: C.muted, letterSpacing: "1px" }}>
          {g.count} {g.unit} TERAKHIR
        </span>
      </div>

      {resetMsg && (
        <p role="status" style={{ color: C.cyan, fontFamily: "monospace", position: "relative", zIndex: 1 }}>
          ✓ {resetMsg}
        </p>
      )}
      {error && (
        <p role="alert" style={{ color: C.magenta, fontFamily: "monospace", position: "relative", zIndex: 1 }}>
          {error}
        </p>
      )}

      {/* Ringkasan */}
      {stats && (
        <div
          className="summary-stat-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "var(--summary-stat-columns, repeat(auto-fit, minmax(min(100%, 150px), 1fr)))",
            gap: "var(--summary-stat-gap, 1rem)",
            marginBottom: "1.25rem",
            position: "relative",
            zIndex: 1,
          }}
        >
          {statBox("TOTAL KLIK", fmtClicks(stats.total), C.green)}
          {statBox(`RATA-RATA / ${g.unit}`, fmtClicks(Math.round(stats.avg)), C.yellow)}
          {statBox("TOMBOL TERPOPULER", labels[0]?.label || "—", C.cyan)}
          {statBox(`${g.unit} TERAMAI`, stats.peak.total ? g.full(stats.peak.date) : "—", C.magenta)}
        </div>
      )}

      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <Section title={`TOTAL KLIK ${g.label}`} accent={C.green}>
          <TrendChart data={series} color={C.green} fmt={(v) => String(Math.round(v))} />
        </Section>

        <Section title={`KLIK PER TOMBOL — ${g.count} ${g.unit} TERAKHIR`} accent={C.cyan}>
          {!labels.length ? (
            <Empty />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
              {labels.map((l) => {
                const meta = metaOf(l.label);
                const pct = stats?.total ? (l.total / stats.total) * 100 : 0;
                const maxTotal = labels[0].total || 1;
                return (
                  <div key={l.label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "0.35rem 0.75rem", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", minWidth: 0 }}>
                      <LinkBadge meta={meta} />
                      <span style={{ color: meta.color, fontFamily: "monospace", fontWeight: 900, fontSize: "0.75rem", letterSpacing: "1px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {l.label}
                      </span>
                    </div>
                    <span style={{ fontFamily: "monospace", fontSize: "0.72rem", color: C.text, fontWeight: 700, whiteSpace: "nowrap" }}>
                      {l.total.toLocaleString("id-ID")} <span style={{ color: C.muted, fontWeight: 400 }}>· {pct.toFixed(0)}%</span>
                    </span>
                    <div style={{ gridColumn: "1 / -1", height: "8px", background: C.trackBg }}>
                      <div
                        style={{
                          width: `${(l.total / maxTotal) * 100}%`,
                          minWidth: l.total ? "4px" : 0,
                          height: "100%",
                          background: meta.color,
                          boxShadow: glow(theme, `0 0 8px ${meta.color}60`),
                          transition: "width 0.4s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Section>

        <Section title={`RINCIAN PER TOMBOL — ${g.label}`} accent={C.yellow}>
          {!labels.length ? (
            <Empty />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ borderCollapse: "collapse", width: "100%", fontSize: "0.85rem", fontFamily: "monospace" }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                    <th style={th("left")}>PERIODE</th>
                    {labels.map((l) => {
                      const meta = metaOf(l.label);
                      return (
                        <th key={l.label} style={{ ...th(), color: meta.color }}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
                            <LinkBadge meta={meta} size={18} />
                            {l.label}
                          </span>
                        </th>
                      );
                    })}
                    <th style={th()}>TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {periods.map((p) => (
                    <tr key={p.date.getTime()} style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td style={td("left", { color: C.muted })}>{g.full(p.date)}</td>
                      {labels.map((l) => (
                        <td key={l.label} style={td("right", !p.counts[l.label] && { color: C.dim })}>
                          {p.counts[l.label] || 0}
                        </td>
                      ))}
                      <td style={td("right", { color: C.green, fontWeight: 900 })}>{p.total}</td>
                    </tr>
                  ))}
                  <tr>
                    <td style={td("left", { color: C.yellow, fontWeight: 900 })}>TOTAL</td>
                    {labels.map((l) => (
                      <td key={l.label} style={td("right", { color: C.yellow, fontWeight: 900 })}>{l.total}</td>
                    ))}
                    <td style={td("right", { color: C.green, fontWeight: 900 })}>{stats?.total ?? 0}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </Section>
      </div>

      {confirmReset && createPortal(
        <ConfirmModal
          open
          title="RESET KLIK LINK"
          message={`Hapus semua data klik tombol (${allClicks.toLocaleString("id-ID")} klik)? Hitungan dimulai lagi dari 0 dan data yang dihapus tidak bisa dikembalikan.`}
          confirmText="RESET"
          variant="danger"
          loading={resetting}
          onConfirm={handleReset}
          onCancel={() => { if (!resetting) setConfirmReset(false); }}
        />,
        document.body,
      )}

      {loading && (
        <div
          style={{
            position: "fixed",
            bottom: "1.5rem",
            right: "1.5rem",
            background: C.panel2,
            border: `1px solid ${C.border}`,
            padding: "8px 16px",
            zIndex: 999,
          }}
        >
          <Skeleton w={96} h={10} />
        </div>
      )}
    </div>
  );
};

export default LinkClicksPage;
