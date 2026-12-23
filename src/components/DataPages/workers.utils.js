import { useContext } from "react";
import ThemeContext from "../../context/ThemeContext";

const darkColors = {
  bg: "#0D0D0F",
  panel: "#131318",
  panel2: "#0F0F14",
  rowAlt: "#0D0D0F",
  border: "#2A2A2E",
  yellow: "#FFE600",
  cyan: "#00E5FF",
  magenta: "#C8475A",
  green: "#39FF14",
  text: "#E8E8E8",
  muted: "#A8A8B2",
  dim: "#2A2A2E",
  /* ── tambahan untuk light mode (AdminDetailPanel/AdminsTable) ── */
  trackBg: "#0A0A0C",
  hoverBg: "#1A1A1F",
  yellowBg: "rgba(255,230,0,0.08)",
  cyanBg: "rgba(0,229,255,0.08)",
  greenBg: "rgba(57,255,20,0.08)",
  magentaBg: "rgba(200,71,90,0.08)",
};

const lightColors = {
  bg: "#FAF7F0",
  panel: "#FFFFFF",
  panel2: "#FFFFFF",
  rowAlt: "#F2EFE6",
  border: "#1A1A1A",
  yellow: "#7A5A00",
  cyan: "#00667A",
  magenta: "#8B1A2B",
  green: "#146E1C",
  text: "#1A1A1A",
  muted: "#5C5C62",
  dim: "#D8D4C8",
  /* ── tambahan untuk light mode (AdminDetailPanel/AdminsTable) ── */
  trackBg: "#EAE6DA",
  hoverBg: "#F0ECE0",
  yellowBg: "rgba(184,134,11,0.16)",
  cyanBg: "rgba(0,137,160,0.16)",
  greenBg: "rgba(31,157,46,0.16)",
  magentaBg: "rgba(139,26,43,0.16)",
};

export const getColors = (theme) =>
  theme === "light" ? lightColors : darkColors;

// Kept for backward compatibility (static dark default)
export const C = darkColors;

export const useWorkersColors = () => {
  const { theme } = useContext(ThemeContext);
  return getColors(theme);
};

export const textGlow = (accentColor, theme) =>
  theme === "light" ? "none" : `0 0 20px ${accentColor}60`;
export const glow = (theme, value) => (theme === "light" ? "none" : value);
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const apiFetch = async (path, signal) => {
  const res = await fetch(`${BASE_URL}${path}`, { credentials: "include", signal });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Terjadi kesalahan.");
  return data;
};

// Warna tetap per nama worker, sama di semua halaman.
// shortcut: warna dari hash nama, dua worker masih bisa mirip; simpan warna di data worker kalau harus pasti beda
const WORKER_SHADES = {
  dark: ["0.8 0.15", "0.68 0.19", "0.9 0.09"],
  light: ["0.43 0.17", "0.34 0.14", "0.45 0.19"],
};
export const workerColor = (name, theme) => {
  let hash = 2166136261;
  for (const char of String(name).trim().toUpperCase()) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  // Acak lagi supaya nama pendek yang mirip tidak jatuh di warna berdekatan
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35);
  hash = (hash ^ (hash >>> 16)) >>> 0;
  const shades = theme === "light" ? WORKER_SHADES.light : WORKER_SHADES.dark;
  return `oklch(${shades[(hash >>> 12) % 3]} ${hash % 360})`;
};

export const fmtRp = (n) => `Rp ${(n || 0).toLocaleString("id-ID")}`;
export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export const glassCard = (accentColor, c = darkColors) => ({
  position: "relative",
  overflow: "hidden",
  background: c.panel2, // disamakan dengan card Analytics
  border: `1px solid ${accentColor}30`,
  padding: "1rem 1.25rem",
  flex: "1 1 140px",
  minWidth: "0",
  boxSizing: "border-box",
});

export const cell = (bold, c = darkColors) => ({
  padding: "0.65rem 0.875rem",
  fontSize: "0.8rem",
  fontFamily: "'Courier New', monospace",
  fontWeight: bold ? 700 : 500,
  color: bold ? c.text : c.muted,
  whiteSpace: "nowrap",
  borderRight: `1px solid ${c.border}`,
});
