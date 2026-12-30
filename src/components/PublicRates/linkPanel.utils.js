// Dipakai tombol dropdown di halaman link dan halaman /mabar-vip

// Hanya http(s) yang boleh jadi link keluar
export const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

// Platform donate yang dikenali dari alamatnya (nama & logo tombol otomatis)
const DONATE_PLATFORMS = {
  "saweria.co": { label: "SAWERIA", icon: "/assets/saweria.webp", accent: "yellow" },
  "sociabuzz.com": { label: "SOCIABUZZ", icon: "/assets/sociabuzz.webp", accent: "green" },
};

// url tombol "panel": satu alamat per baris
export const getDonateLinks = (url) =>
  (url || "")
    .split(/\s+/)
    .filter(safeUrl)
    .map((href, _, all) => {
      const host = href.replace(/^https?:\/\/(www\.)?/i, "").split(/[/?#:]/)[0].toLowerCase();
      return { href, label: all.length > 1 ? host : "DONATE", accent: "yellow", ...DONATE_PLATFORMS[host] };
    });

// Baris deskripsi seperti "6 Game: 50K" tampil sebagai baris harga (nama kiri, harga kanan).
// Jam seperti "Live: 20:00 - 04:00" bukan harga, tetap jadi teks biasa.
export const PRICE_LINE = /^([^:]+?)\s*:\s*((?:rp\.?\s*)?\d[^\s:]*)$/i;
