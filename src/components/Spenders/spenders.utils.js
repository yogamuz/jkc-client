export const mono = { fontFamily: "'Courier New', monospace" };
export const fmtRp = (n) => `Rp ${(n || 0).toLocaleString("id-ID")}`;
export const PAGE_SIZES = [5, 10, 20, 50];

// Dua kartu per baris (satu kolom di layar sempit)
export const GRID = {
  display: "grid",
  gap: "0.9rem",
  alignItems: "start",
};

export const GRID_CSS = `
.jc-spender-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (max-width: 900px) { .jc-spender-grid { grid-template-columns: minmax(0, 1fr); } }
`;

export const DEFAULT_SOCIALS = [
  { platform: "TikTok", url: "" },
  { platform: "Instagram", url: "" },
];
