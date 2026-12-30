import { useEffect, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { getPublicSite } from "../services/siteService";
import { PAGE_META } from "../constants/seo";
import { serviceTabAccents } from "../constants/serviceTabAccents";
import { getLinkAccentColor } from "../constants/linkAccents";
import { Skeleton as Skel } from "../components/ui/Skeleton";
import PublicPageLayout from "../components/PublicRates/PublicPageLayout";
import RisingTab from "../components/PublicRates/RisingTab";
import TermsCard from "../components/PublicRates/TermsCard";
import { PUBLIC_CSS, WA_NUMBER, buildWaLink, orderButtonStyle } from "../components/PublicRates/publicRates.utils";
import { PRICE_LINE, getDonateLinks } from "../components/PublicRates/linkPanel.utils";

// Isi diambil dari dashboard: tombol link dropdown berlabel "mabar", paket Mabar, dan S&K Mabar
const MabarVipPage = () => {
  const isLight = useTheme().theme === "light";
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicSite()
      .then((res) => {
        if (active && res?.data) setSite(res.data);
      })
      .catch(() => {
        // gagal muat CMS: tombol WhatsApp tetap tampil
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cardBg = isLight ? "#ffffff" : "#141414";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";
  const accent = isLight ? "#8a6508" : "#FFE600";
  const waNumber = site?.waNumber || WA_NUMBER;
  const panel = (site?.links || []).find((l) => l.type === "panel" && !l.isDisabled && /mabar/i.test(l.label));
  const lines = (panel?.description || "").split(/\r?\n/).map((line) => line.trim());
  const mabarTiers = site?.mabarTiers || [];
  const buttonStyle = (color) => ({
    ...orderButtonStyle(color),
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    padding: "0.7rem",
    fontSize: "0.8rem",
  });

  return (
    <PublicPageLayout
      meta={PAGE_META.mabarVip}
      heading="Mabar VIP Mobile Legends"
      intro="Harga dan ketentuan main bareng VIP di JOKICALM."
    >
      <style>{PUBLIC_CSS}</style>
      {loading && <Skel h={220} r={12} />}

      {panel?.description && (
        <section style={{ padding: "0.9rem 1rem", background: cardBg, border: `1px solid ${border}`, borderRadius: "12px" }}>
          <h2 style={{ margin: "0 0 0.35rem", color: accent, fontSize: "0.8rem", fontWeight: 900, letterSpacing: "1px" }}>HARGA MABAR VIP</h2>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", fontSize: "0.9rem" }}>
            {lines.map((line, k) => {
              const price = PRICE_LINE.exec(line);
              const icon = panel.descriptionIcons?.[k];
              return (
                line && (
                  <li key={k} style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.6rem 0", borderTop: `1px solid ${border}` }}>
                    {icon && <img src={icon} alt="" width={24} height={24} style={{ objectFit: "contain" }} />}
                    <span style={{ flex: 1 }}>{price ? price[1] : line}</span>{" "}
                    {price && <strong style={{ color: accent }}>{price[2]}</strong>}
                  </li>
                )
              );
            })}
          </ul>
        </section>
      )}

      {mabarTiers.length > 0 && (
        <div style={{ marginTop: "1.5rem" }}>
          <RisingTab
            siteLoading={false}
            risingTiers={mabarTiers}
            service="mabar"
            accent={serviceTabAccents.mabar}
            cardBg={cardBg}
            textPrimary={isLight ? "#1a1a1a" : "#E8E8E8"}
            textMuted={isLight ? "#8a7a6a" : "#888"}
            waNumber={waNumber}
          />
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: "0.6rem", marginTop: "1rem" }}>
        {getDonateLinks(panel?.url).map((d, k) => (
          <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer" style={buttonStyle(getLinkAccentColor(d.accent, k, isLight))}>
            {d.icon && <img src={d.icon} alt="" width={24} height={24} />}
            {d.label}
          </a>
        ))}
        <a href={buildWaLink("mau mabar vip dong", waNumber)} target="_blank" rel="noopener noreferrer" style={buttonStyle(isLight ? "#128C4A" : "#25D366")}>
          WHATSAPP ADMIN
        </a>
      </div>

      <TermsCard title="KETENTUAN MABAR VIP" text={site?.terms?.mabar} cardBg={cardBg} border={border} accent={accent} />
    </PublicPageLayout>
  );
};

export default MabarVipPage;
