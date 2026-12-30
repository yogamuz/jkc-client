import { useState, useEffect } from "react";
import CornerGlow from "../components/ui/CornerGlow";
import CircuitBg from "../components/ui/CircuitBg";
import PricelistTabs from "../components/PricelistTabs";
import { useTheme } from "../context/ThemeContext";
import usePreviewFrame from "../hooks/usePreviewFrame";
import usePageMeta from "../hooks/usePageMeta";
import { PAGE_META } from "../constants/seo";
import PublicLogo from "../components/PublicRates/PublicLogo";
import PublicNav from "../components/PublicRates/PublicNav";
import { getPublicRates } from "../services/seasonService";
import { getPublicSite } from "../services/siteService";
import { WA_NUMBER, PUBLIC_CSS } from "../components/PublicRates/publicRates.utils";
import PublicHeader from "../components/PublicRates/PublicHeader";
import TopSpenderSection from "../components/PublicRates/TopSpenderSection";
import RankTab from "../components/PublicRates/RankTab";
import RisingTab from "../components/PublicRates/RisingTab";
import { serviceTabAccents } from "../constants/serviceTabAccents";

const PublicRatesPage = ({ seasonName = null }) => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [tab, setTab] = useState("rank");
  const contentRef = usePreviewFrame();
  usePageMeta(PAGE_META.priceList);

  // Data harga murni dari API.
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Teks, nomor WA, Top Spender & tier rising dari CMS (diatur owner di dashboard).
  const [site, setSite] = useState(null);
  const [siteLoading, setSiteLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicSite()
      .then((res) => {
        if (active && res?.data) setSite(res.data);
      })
      .catch(() => {
        // gagal muat CMS: pakai teks & nomor default
      })
      .finally(() => {
        if (active) setSiteLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getPublicRates(seasonName)
      .then((res) => {
        const payload = res?.data;
        if (
          active &&
          payload &&
          Array.isArray(payload.rates) &&
          payload.rates.length > 0
        ) {
          setData(payload);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [seasonName]);

  const waNumber = site?.waNumber || WA_NUMBER;
  // Satu baris S&K = satu row
  const termsRows = (site?.terms?.[tab] || "").split("\n").map((row) => row.trim()).filter(Boolean);
  const topSpenders = site?.spenders || [];
  const risingTiers = site?.risingTiers || [];
  const packageTiers = {
    rising: risingTiers,
    classic: site?.classicTiers || [],
    montage: site?.montageTiers || [],
    mabar: site?.mabarTiers || [],
  };

  const bg = isLight ? "#FFF7F0" : "#0D0D0D";
  const textPrimary = isLight ? "#1a1a1a" : "#E8E8E8";
  const textMuted = isLight ? "#8a7a6a" : "#888";
  const accent = isLight ? "#B8860B" : "#FFE600";
  const cardBg = isLight ? "#ffffff" : "#141414";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        background: bg,
        fontFamily: "'Courier New', Courier, monospace",
        overflow: "hidden",
      }}
    >
      <style>{PUBLIC_CSS}</style>
      <CircuitBg />
      <CornerGlow />

      <div
        ref={contentRef}
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "760px",
          margin: "0 auto",
          padding: "3rem 1.5rem 4rem",
        }}
      >
        <PublicLogo />
        <PublicHeader
          data={data}
          site={site}
          siteLoading={siteLoading}
          isLight={isLight}
          textPrimary={textPrimary}
          textMuted={textMuted}
          accent={accent}
        />

        {/* Top Spender: tepat di bawah header season */}
        {(siteLoading || topSpenders.length > 0) && (
          <TopSpenderSection
            site={site}
            siteLoading={siteLoading}
            topSpenders={topSpenders}
            accent={accent}
            cardBg={cardBg}
            border={border}
            textPrimary={textPrimary}
            textMuted={textMuted}
          />
        )}

        {/* Tab: hanya bagian di bawah ini yang berganti */}
        <PricelistTabs active={tab} onChange={setTab} />

        {(tab === "rank" || tab === "gendong") && (
          <RankTab
            service={tab === "gendong" ? "jokgen" : "joki"}
            loading={loading}
            data={data}
            error={error}
            cardBg={cardBg}
            border={border}
            textPrimary={textPrimary}
            textMuted={textMuted}
            accent={accent}
            waNumber={waNumber}
          />
        )}

        {packageTiers[tab] && (
          <RisingTab
            key={tab}
            siteLoading={siteLoading}
            risingTiers={packageTiers[tab]}
            service={tab}
            accent={tab === "rising" ? accent : serviceTabAccents[tab]}
            cardBg={cardBg}
            textPrimary={textPrimary}
            textMuted={textMuted}
            waNumber={waNumber}
          />
        )}

        {termsRows.length > 0 && (
          <section
            style={{
              marginTop: "1.5rem",
              padding: "0.9rem 1rem",
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "12px",
            }}
          >
            <h2 style={{ margin: "0 0 0.35rem", color: accent, fontSize: "0.8rem", fontWeight: 900, letterSpacing: "1px" }}>
              SYARAT &amp; KETENTUAN
            </h2>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", color: textPrimary, fontSize: "0.8rem", lineHeight: 1.6, overflowWrap: "anywhere" }}>
              {termsRows.map((row, i) => (
                <li key={i} style={{ padding: "0.55rem 0", borderTop: `1px solid ${border}` }}>
                  {row}
                </li>
              ))}
            </ul>
          </section>
        )}
        <PublicNav />
      </div>
    </div>
  );
};

export default PublicRatesPage;
