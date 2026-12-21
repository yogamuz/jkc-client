import { useContext } from "react";
import ThemeContext from "../../context/ThemeContext";

/* ── Design tokens ─────────────────────────────────────── */
export const darkColors = {
  bg: "#0D0D0F",
  panel: "#131318",
  border: "#2A2A2E",
  yellow: "#FFE600",
  cyan: "#00E5FF",
  magenta: "#FF3CAC",
  green: "#39FF14",
  text: "#E8E8E8",
  muted: "#A8A8B2",
  dim: "#2A2A2E",
  mutedAlt: "#9A9A9A",
  trackBg: "#0A0A0C",
};

export const lightColors = {
  bg: "#FAF7F0",
  panel: "#FFFFFF",
  border: "#1A1A1A",
  yellow: "#B8860B",
  cyan: "#0089A0",
  magenta: "#CC2E89",
  green: "#1F9D2E",
  text: "#1A1A1A",
  dim: "#D8D4C8",
  muted: "#5C5C62",
  trackBg: "#EAE6DA",
};

export const getColors = (theme) => (theme === "light" ? lightColors : darkColors);

export const useDashboardColors = () => {
  const { theme } = useContext(ThemeContext);
  return getColors(theme);
};

export const TIER_COLORS = {
  EPIC: "#4ADE80",
  LEGEND: "#FACC15",
  MAWI: "#C0C0C0",
  HONOR: "#22D3EE",
  GLORY: "#FB923C",
  IMO: "#A78BFA",
};

export const TIER_ICONS = {
  GM: "/assets/grandmaster.webp",
  EPIC: "/assets/epig.webp",
  LEGEND: "/assets/legend.webp",
  MAWI: "/assets/mawi.webp",
  HONOR: "/assets/honor.webp",
  GLORY: "/assets/glory.webp",
  IMO: "/assets/immortal.webp",
};

/* glow dimatiin di light mode biar gak norak */
export const glow = (theme, value) => (theme === "light" ? "none" : value);

export const glassCard = (accentColor, c) => ({
  position: "relative",
  overflow: "hidden",
  background: `radial-gradient(ellipse at 60% 40%, ${accentColor}18 0%, ${c.panel}00 60%), ${c.panel}`,
  border: `1px solid ${accentColor}60`,
  padding: "1.1rem 1.25rem 1rem",
  flex: "1 1 140px",
  minWidth: "0",
  boxSizing: "border-box",
});

export const fmtRp = (n) => `Rp ${(n || 0).toLocaleString("id-ID")}`;
export const fmtK = (n) =>
  n >= 1_000_000
    ? `${(n / 1_000_000).toFixed(1)}jt`
    : n >= 1_000
      ? `${(n / 1_000).toFixed(0)}rb`
      : String(n);

export const getPromos = (r, service) =>
  (r.promos || []).filter((p) => (p.service || "joki") === service);

export const PROMO_COLOR = { dark: "#FF6A00", light: "#D94F00" };
