import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { getPublicSite } from "../services/siteService";
import { PAGE_META } from "../constants/seo";
import PublicPageLayout from "../components/PublicRates/PublicPageLayout";
import TermsCard from "../components/PublicRates/TermsCard";
import { WA_NUMBER, buildWaLink, orderButtonStyle } from "../components/PublicRates/publicRates.utils";

const CaraOrderPage = () => {
  const isLight = useTheme().theme === "light";
  const [site, setSite] = useState(null);

  useEffect(() => {
    let active = true;
    getPublicSite()
      .then((res) => {
        if (active && res?.data) setSite(res.data);
      })
      .catch(() => {
        // gagal muat CMS: langkah order tetap tampil dengan nomor default
      });
    return () => {
      active = false;
    };
  }, []);

  const cardBg = isLight ? "#ffffff" : "#141414";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";
  const accent = isLight ? "#8a6508" : "#FFE600";
  const linkStyle = { color: accent, fontWeight: 700 };

  // Hanya alur yang memang ada di website; pembayaran dan detail lain dibahas dengan admin
  const steps = [
    <>Buka <Link to={PAGE_META.priceList.path} style={linkStyle}>price list</Link>, lalu pilih kategori yang kamu mau, misalnya Rank atau Gendong.</>,
    <>Pilih tier atau paketnya, lalu klik tombol ORDER.</>,
    <>WhatsApp admin terbuka dengan pesan yang sudah terisi. Kirim pesannya.</>,
    <>Lanjutkan detail ordernya langsung dengan admin di chat.</>,
  ];

  return (
    <PublicPageLayout
      meta={PAGE_META.caraOrder}
      heading="Cara Order Joki"
      intro="Order joki di JOKICALM lewat WhatsApp admin."
    >
      <section style={{ padding: "0.9rem 1rem", background: cardBg, border: `1px solid ${border}`, borderRadius: "12px" }}>
        <h2 style={{ margin: "0 0 0.6rem", color: accent, fontSize: "0.8rem", fontWeight: 900, letterSpacing: "1px" }}>ORDER JOKI RANK & GENDONG</h2>
        <ol style={{ margin: 0, paddingInlineStart: "1.4rem", listStyle: "decimal", display: "grid", gap: "0.7rem", fontSize: "0.85rem", lineHeight: 1.6 }}>
          {steps.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      </section>

      <section style={{ marginTop: "1.5rem", padding: "0.9rem 1rem", background: cardBg, border: `1px solid ${border}`, borderRadius: "12px", fontSize: "0.85rem", lineHeight: 1.6 }}>
        <h2 style={{ margin: "0 0 0.35rem", color: accent, fontSize: "0.8rem", fontWeight: 900, letterSpacing: "1px" }}>ORDER MABAR VIP</h2>
        Harga, tombol donate, dan ketentuannya ada di halaman <Link to={PAGE_META.mabarVip.path} style={linkStyle}>Mabar VIP</Link>.
      </section>

      <a
        href={buildWaLink("mau order joki dong", site?.waNumber || WA_NUMBER)}
        target="_blank"
        rel="noopener noreferrer"
        style={{ ...orderButtonStyle(isLight ? "#128C4A" : "#25D366"), marginTop: "1rem", padding: "0.8rem", fontSize: "0.8rem" }}
      >
        CHAT ADMIN DI WHATSAPP
      </a>

      <TermsCard title="KETENTUAN JOKI GENDONG" text={site?.terms?.gendong} cardBg={cardBg} border={border} accent={accent} />
    </PublicPageLayout>
  );
};

export default CaraOrderPage;
