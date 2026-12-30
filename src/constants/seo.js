// Title, description, dan URL tiap halaman. Dipakai usePageMeta (browser) dan vite.config.js (HTML per halaman).
export const SITE_URL = "https://jokicalm.store";

export const PAGE_META = {
  home: {
    path: "/",
    title: "JOKICALM - Jasa Joki Mobile Legends & Mabar VIP",
    description:
      "Jasa joki rank Mobile Legends, gendong, classic, dan mabar VIP mulai 10K/game. Cek price list dan order langsung ke admin JOKICALM.",
  },
  priceList: {
    path: "/price-list",
    title: "Price List Joki Mobile Legends - JOKICALM",
    description:
      "Daftar harga joki rank dan joki gendong Mobile Legends per tier, plus paket rising star. Order langsung lewat WhatsApp admin JOKICALM.",
  },
  mabarVip: {
    path: "/mabar-vip",
    title: "Mabar VIP Mobile Legends - JOKICALM",
    description:
      "Mabar VIP Mobile Legends bareng JOKICALM. Lihat harga per game, jadwal live, role yang tersedia, dan ketentuan mabar.",
  },
  caraOrder: {
    path: "/cara-order",
    title: "Cara Order Joki Mobile Legends - JOKICALM",
    description:
      "Cara order joki rank, gendong, dan mabar VIP di JOKICALM: pilih paket di price list, klik order, lalu lanjut chat admin di WhatsApp.",
  },
  admin: { title: "JOKICALM | Dashboard", noindex: true },
  notFound: { title: "Halaman tidak ditemukan - JOKICALM", noindex: true },
};
