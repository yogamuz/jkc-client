export const formatRupiah = (n) =>
  n && n > 0 ? `Rp${n.toLocaleString("id-ID")}` : "Belum tersedia";

// Default; nomor sebenarnya diatur owner dari dashboard (Halaman Harga).
export const WA_NUMBER = "62895385134865";

// Teks default bila pengaturan dari server belum bisa dimuat.
export const DEFAULT_ANNOUNCEMENT =
  "Harga yang tertera di poster toko adalah harga awal. Promo akhir season order 10+2 berlaku kelipaatan.";

export const buildWaLink = (message, number = WA_NUMBER) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

export const orderButtonStyle = (color) => ({
  display: "block",
  alignSelf: "stretch",
  padding: "0.35rem 0.2rem",
  borderRadius: "8px",
  textAlign: "center",
  textDecoration: "none",
  fontSize: "clamp(0.5rem, 2.2vw, 0.65rem)",
  fontWeight: 900,
  letterSpacing: "1px",
  overflowWrap: "anywhere",
  color,
  border: `1px solid ${color}66`,
  background: `${color}12`,
});

export const TIER_ICONS = {
  GRANDMASTER: "/assets/grandmaster.webp",
  EPIC: "/assets/epig.webp",
  LEGEND: "/assets/legend.webp",
  MAWI: "/assets/mawi.webp",
  HONOR: "/assets/honor.webp",
  GLORY: "/assets/glory.webp",
  IMO: "/assets/immortal.webp",
};

export const TIER_BONUS_COLOR = {
  GRANDMASTER: "#60A5FA", // biru
  EPIC: "#4ADE80", // hijau
  LEGEND: "#FACC15", // kuning/emas
  MAWI: "#C0C0C0", // silver
  HONOR: "#22D3EE", // cyan
  GLORY: "#FB923C", // oranye
  IMO: "#A78BFA", // ungu
};

// Warna aksen kartu Joki Rising mengikuti warna pialanya.
export const ICON_ACCENT = {
  merah: "#FF5A5F",
  emas: "#FFB800",
  ungu: "#B56CFF",
  biru: "#38A9FF",
  hijau: "#2EE6A8",
  coklat: "#FF9A3C",
};

// Nama file gambar piala per warna (ada di public/rising/)
export const RISING_IMG = {
  merah: "/rising/rising-piala-merah-regional.webp",
  emas: "/rising/rising-piala-emas-subregional.webp",
  ungu: "/rising/rising-piala-ungu-provinsi.webp",
  biru: "/rising/rising-piala-biru-kota.webp",
  hijau: "/rising/rising-piala-hijau.webp",
  coklat: "/rising/rising-piala-coklat.webp",
};

// Alias nama tier dari DB -> nama tier yang dipakai di tabel & tampilan.
export const TIER_ALIAS = {
  GM: "GRANDMASTER",
};

export const normalizeTier = (tier) => {
  const up = tier.toUpperCase();
  return TIER_ALIAS[up] || up;
};

export const getTierIcon = (tier) =>
  TIER_ICONS[normalizeTier(tier)] ||
  `https://placehold.co/32x32/1a1a1a/FFE600?text=${tier.charAt(0)}`;

/* ── Animasi & skeleton (keyframes global untuk halaman ini) ── */
export const PUBLIC_CSS = `
@keyframes jcRise { from { opacity: 0; transform: translateY(22px) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes jcFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes jcPulse { 0%, 100% { box-shadow: 0 0 10px var(--c); } 50% { box-shadow: 0 0 26px var(--c); } }
@keyframes jcShine { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
.jc-spender { animation: jcRise 0.7s cubic-bezier(.2,.8,.2,1) both; transition: transform .25s ease, box-shadow .25s ease; }
.jc-spender:hover { transform: translateY(-4px); }
.jc-first { animation: jcRise 0.7s cubic-bezier(.2,.8,.2,1) both, jcPulse 2.8s ease-in-out 0.9s infinite; }
.jc-avatar-first { animation: jcFloat 3s ease-in-out infinite; }
.jc-rank {
  background: linear-gradient(90deg, var(--c) 0%, #fff 50%, var(--c) 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: jcShine 3s linear infinite;
}
.jc-rising-grid { display: grid; gap: 0.5rem; grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 639px) {
  .jc-rate-promo { white-space: nowrap; letter-spacing: 0 !important; }
}
@media (min-width: 640px) { .jc-rising-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.1rem; } }
/* Rank & Gendong: desktop 4 kartu per baris, sisanya di tengah (7 kartu = 4/3) */
.jc-rank-grid { display: flex; flex-wrap: wrap; justify-content: center; }
.jc-rank-grid > * { flex: 0 0 calc((100% - 3.3rem) / 4); }
/* HP: tetap 4/3, jadi jarak, huruf, dan tombol di dalam kartu ikut diperkecil */
@media (max-width: 639px) {
  .jc-rank-grid { gap: 0.25rem; }
  .jc-rank-grid > * { flex-basis: calc((100% - 0.75rem) / 4); }
  .jc-rank-grid .jc-rate-details { padding: 0.5rem 0.2rem; }
  .jc-rank-grid h2 { font-size: clamp(0.5rem, 2.5vw, 0.95rem) !important; }
  /* Kartu lebih sempit dari Rising Star, jadi tingginya diturunkan supaya proporsi tombolnya sama */
  .jc-rank-grid .jc-rate-details a {
    padding: 0.2rem 0.1rem !important;
    border-radius: 6px !important;
    line-height: 1.2;
  }
}
.jc-rate-card { overflow: hidden; }
.jc-rate-card-hover {
  border: 1px solid color-mix(in srgb, var(--rate-card-accent) 33%, transparent);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}
@media (hover: hover) {
  .jc-rate-card-hover:hover {
    border-color: var(--rate-card-accent);
    box-shadow: 0 0 18px color-mix(in srgb, var(--rate-card-accent) 21%, transparent);
    transform: translateY(-3px);
  }
}
.jc-rate-art {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  width: 100%;
  aspect-ratio: 1;
}
.jc-rate-details {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  padding: clamp(0.5rem, 2vw, 0.9rem) clamp(0.25rem, 1.5vw, 0.85rem);
}
@media (min-width: 640px) { .jc-rate-art { aspect-ratio: 3 / 4; } }
@media (prefers-reduced-motion: reduce) {
  .jc-spender, .jc-first, .jc-avatar-first, .jc-rank { animation: none !important; }
  .jc-rate-card-hover { transition: none; }
  .jc-rate-card-hover:hover { transform: none; }
}
`;

/* ── Top Spender: link sosmed (handle @user juga diterima) ── */
export const SOCIAL_BASE = {
  tiktok: "https://www.tiktok.com/@",
  instagram: "https://www.instagram.com/",
};
export const socialHref = (platform, url) => {
  if (/^https?:\/\//i.test(url)) return url;
  const base = SOCIAL_BASE[String(platform).toLowerCase()];
  const handle = url.replace(/^@/, "");
  return base ? `${base}${handle}` : `https://${url}`;
};

export const PODIUM_COLORS = { 1: "#FFD700", 2: "#C0C0C0", 3: "#CD7F32" };