import { useContext } from "react";
import ThemeContext from "../context/ThemeContext"; // sesuaikan path sesuai struktur project-mu

/* ── Design tokens ─────────────────────────────────────── */
const darkColors = {
  bg: "#0D0D0F",
  panel: "#121214",
  border: "#2A2A2E",
  yellow: "#FFE600",
  cyan: "#00E5FF",
  magenta: "#C8475A",
  green: "#39FF14",
  text: "#E8E8E8",
  dim: "#2A2A2E",
  /* ── tambahan untuk AnalyticsPage (eks-hardcoded hex) ── */
  panel2: "#0F0F14",
  trackBg: "#0A0A0C",
  muted: "#A8A8B2",
  mutedAlt: "#8A8A94",
  hoverBg: "#1A1A1F",
  /* ── tambahan disamakan dengan workers.utils (badge bg + row alt) ── */
  rowAlt: "#0D0D0F",
  yellowBg: "rgba(255,230,0,0.08)",
  cyanBg: "rgba(0,229,255,0.08)",
  greenBg: "rgba(57,255,20,0.08)",
  magentaBg: "rgba(200,71,90,0.08)",
  /* ── tambahan untuk modal (sebelumnya tidak terdefinisi) ── */
  modalBg: "#101012",
  subtleBg: "#1A1A1F",
  modalFooterBg: "#0D0D0F",
  outlineBorder: "#2A2A2E",
  outlineBorderHover: "#00E5FF",
};

const lightColors = {
  bg: "#FAF7F0",
  panel: "#FFFFFF",
  border: "#1A1A1A",
  yellow: "#B8860B",
  cyan: "#0089A0",
  magenta: "#8B1A2B",
  green: "#1F9D2E",
  text: "#1A1A1A",
  muted: "#5C5C62",
  dim: "#D8D4C8",
  /* ── tambahan untuk AnalyticsPage (eks-hardcoded hex) ── */
  panel2: "#FFFFFF",
  trackBg: "#EAE6DA",
  mutedAlt: "#6B6B70",
  hoverBg: "#F0ECE0",
  /* ── tambahan disamakan dengan workers.utils (badge bg + row alt) ── */
  rowAlt: "#F2EFE6",
  yellowBg: "rgba(184,134,11,0.16)",
  cyanBg: "rgba(0,137,160,0.16)",
  greenBg: "rgba(31,157,46,0.16)",
  magentaBg: "rgba(139,26,43,0.16)",
  /* ── tambahan untuk modal (sebelumnya tidak terdefinisi) ── */
  modalBg: "#FFFFFF",
  subtleBg: "#F5F2E9",
  modalFooterBg: "#F2EFE6",
  outlineBorder: "#1A1A1A",
  outlineBorderHover: "#0089A0",
};

export const getColors = (theme) => (theme === "light" ? lightColors : darkColors);

/* Tetap diekspor untuk backward compatibility (default statis, dark) */
export const C = darkColors;

/* Hook baru: pakai ini di komponen agar warna reaktif terhadap theme */
export const useDataPageColors = () => {
  const { theme } = useContext(ThemeContext);
  return getColors(theme);
};

/* ── Glow helper — dimatikan di light mode biar gak norak ── */
export const glow = (theme, value) => (theme === "light" ? "none" : value);

/* ── Warna isi order. Metode pembayaran mengikuti merek; dicerahkan/digelapkan agar terbaca di tiap tema ── */
const ORDER_COLORS = {
  JOKIRANK: { dark: "#7DB7FF", light: "#1A4FA3" },
  JOKIGENDONG: { dark: "#FF8AD1", light: "#981668" },
  JOKIRISING: { dark: "#FFC24D", light: "#7A4A00" },
  JOKIMONTAGE: { dark: "#B79CFF", light: "#5A30AD" },
  TANGGAL: { dark: "#FFB38A", light: "#8A3F12" },
  JAM: { dark: "#8FE3B0", light: "#1B6345" },
  HARGA: { dark: "#00E5FF", light: "#00667A" },
  GAJI: { dark: "#FFE600", light: "#6B5000" },
  PROFIT: { dark: "#39FF14", light: "#146E1C" },
  PENDING: { dark: "#FFE600", light: "#7A5A00" },
  PROCESS: { dark: "#39FF14", light: "#146E1C" },
  DONE: { dark: "#00E5FF", light: "#00667A" },
  QRIS: { dark: "#FF5C7A", light: "#B8002E" },
  SEABANK: { dark: "#FFB02E", light: "#8A4A00" },
  SPAY: { dark: "#FF7038", light: "#A82C08" },
  DANA: { dark: "#3FA9FF", light: "#0A5CA3" },
  BCA: { dark: "#8C9EFF", light: "#003D8F" },
  OVO: { dark: "#C58BFF", light: "#5B2DA8" },
  GOPAY: { dark: "#1FD6C1", light: "#006860" },
};
ORDER_COLORS.SHOPEEPAY = ORDER_COLORS.SPAY;
ORDER_COLORS.SHOPEE = ORDER_COLORS.SPAY;

// Nilai yang tidak dikenal: undefined, pemanggil memakai warna biasa
export const orderColor = (value, theme) =>
  ORDER_COLORS[String(value ?? "").replace(/\s/g, "").toUpperCase()]?.[theme === "light" ? "light" : "dark"];

/* ── Pilihan tampilan order: berwarna (default) atau abu-abu ── */
const ORDER_COLORFUL_KEY = "jokicalm_order_colorful";
let orderColorful = true;
try {
  orderColorful = localStorage.getItem(ORDER_COLORFUL_KEY) !== "off";
} catch {
  // Tanpa localStorage, pilihan berlaku selama halaman terbuka.
}
export const isOrderColorful = () => orderColorful;
export const setOrderColorful = (value) => {
  orderColorful = value;
  try {
    localStorage.setItem(ORDER_COLORFUL_KEY, value ? "on" : "off");
  } catch {
    // Pilihan tetap berlaku selama halaman terbuka.
  }
};
// Untuk tabel dan form order: undefined saat mode abu-abu
export const useOrderColor = () => {
  const { theme } = useContext(ThemeContext);
  return (value) => (orderColorful ? orderColor(value, theme) : undefined);
};

/* ── Glass card with radial glow ── */
export const glassCard = (accentColor, c = darkColors) => ({
  position: "relative",
  overflow: "hidden",
  background: c.panel2, // disamakan dengan card Analytics
  border: `1px solid ${accentColor}30`,
  padding: "1.1rem 1.25rem 1rem",
  flex: "1 1 140px",
  minWidth: "0",
  boxSizing: "border-box",
});

/* ── Table cell ── */
export const cell = (bold, c = darkColors) => ({
  padding: "0.65rem 0.875rem",
  fontSize: "0.8rem",
  fontFamily: "'Courier New', monospace",
  fontWeight: bold ? 700 : 500,
  color: bold ? c.text : c.muted,
  whiteSpace: "nowrap",
  borderRight: `1px solid ${c.border}`,
});

export const tableFrame = (c) => ({
  border: `1px solid ${c.yellow}60`,
  background: c.panel,
  overflow: "hidden",
  position: "relative",
  zIndex: 1,
});

export const tableHeader = (c) => ({
  padding: "0.7rem 0.875rem",
  fontSize: "0.6rem",
  letterSpacing: "2px",
  textAlign: "left",
  color: c.yellow,
  borderRight: `1px solid ${c.border}`,
  background: c.bg,
  fontFamily: "'Courier New', monospace",
  fontWeight: 900,
  whiteSpace: "nowrap",
  textTransform: "uppercase",
});

export const tableRow = (index, c) => ({
  borderBottom: `1px solid ${c.border}`,
  background: index % 2 === 0 ? c.panel : c.rowAlt,
});

export const PAYMENT_CONTROLS = [
  { label: "ALL" },
  { label: "UNPAID" },
  { label: "PAID" },
  { label: "BULK PAID", bulkPaid: true },
];

export const tableAction = (c, accent = c.cyan) => ({
  padding: "4px 10px",
  border: `1px solid ${accent}`,
  color: accent,
  background: "transparent",
  fontFamily: "'Courier New', monospace",
  fontWeight: 900,
  fontSize: "0.65rem",
  letterSpacing: "1px",
});

/* ── Shared input style ── */
export const getInputS = (c = darkColors) => ({
  background: c.bg,
  border: `1px solid ${c.border}`,
  padding: "0.5rem 0.75rem",
  color: c.text,
  fontWeight: 600,
  fontSize: "0.85rem",
  outline: "none",
  fontFamily: "'Courier New', monospace",
  width: "100%",
});
/* Tetap diekspor sebagai default statis (dark) untuk backward compatibility */
export const inputS = getInputS();

/* ── Shared label style ── */
export const getLabelS = (c = darkColors) => ({
  fontSize: "0.58rem",
  color: c.muted,
  fontWeight: 900,
  letterSpacing: "2px",
  fontFamily: "'Courier New', monospace",
  marginBottom: "4px",
  display: "block",
});
/* Tetap diekspor sebagai default statis (dark) untuk backward compatibility */
export const labelS = getLabelS();

/* ── Status cycle for click-to-change ── */
export const PAGE_SIZES = [10, 25, 50, 100];

export const STATUS_CYCLE = { PENDING: "DONE", DONE: "CANCEL", CANCEL: "PENDING" };

/* ── Column map for Excel import ── */
export const COLUMN_MAP = {
  NO: "_skip",
  NAME: "customerName",
  CUSTOMER: "customerName",
  DATE: "date",
  TANGGAL: "date",
  CATEGORY: "category",
  KATEGORI: "category",
  TYPE: "_type",
  TIPE: "_type",
  PAYMENT: "payment",
  BAYAR: "payment",
  PRICE: "price",
  HARGA: "price",
  "WORKER SALARY": "_workerSalary",
  SALARY: "_workerSalary",
  WORKER: "_workerName",
  STATUS: "_status",
  PAID: "_paid",
  PROFIT: "_skip",
  REQ: "_req",
  "REQ (TIER)": "_req",
};

/* ── Keys that are NOT extra columns ── */
export const DEFAULT_KEYS = new Set([
  "no",
  "customerName",
  "date",
  "category",
  "payment",
  "price",
  "workers",
  "totalWorkerSalary",
  "profit",
  "status",
  "paid",
  "aksi",
  "REQ",
  "req",
  "WORKER",
  "worker",
  "TYPE",
  "type",
  "PAID",
]);
