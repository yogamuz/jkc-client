import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  FaInstagram,
  FaTiktok,
  FaYoutube,
  FaWhatsapp,
  FaTelegramPlane,
  FaFacebook,
} from "react-icons/fa";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { useTheme } from "../context/ThemeContext";
import { getPublicSite } from "../services/siteService";
import { Skeleton as Skel } from "../components/ui/Skeleton";

// Default; nomor sebenarnya diatur owner dari dashboard (Halaman Harga).
const WA_NUMBER = "62895385134865";

// Dipakai bila pengaturan dari server gagal dimuat, supaya halaman tidak kosong.
const DEFAULT_LINKS = [
  { label: "LIST HARGA", type: "pricelist", url: "", subtext: "" },
  {
    label: "JOKI RISING STAR",
    type: "wa",
    url: "mau joko rising star dong",
    subtext: "",
  },
  { label: "JOKI GENDONG", type: "wa", url: "mau jokgen dong", subtext: "" },
];

const SOCIAL_ICONS = {
  instagram: FaInstagram,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  whatsapp: FaWhatsapp,
  telegram: FaTelegramPlane,
  facebook: FaFacebook,
};

const buildWaLink = (message, number = WA_NUMBER) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

// Hanya http(s) yang boleh jadi link keluar
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

const LinkPage = () => {
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicSite("link")
      .then((res) => {
        if (active && res?.data) setSite(res.data);
      })
      .catch(() => {
        // gagal muat CMS: pakai tampilan default
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const name = site?.profileName || "JOKICALM";

  useEffect(() => {
    const prev = document.title;
    document.title = name;
    return () => {
      document.title = prev;
    };
  }, [name]);

  const waNumber = site?.waNumber || WA_NUMBER;
  const links = site ? site.links || [] : loading ? [] : DEFAULT_LINKS;
  const socialIcons = site?.socialIcons || [];
  const pricelistPath = site?.activeSeasonName
    ? `/pricelist-${site.activeSeasonName.toLowerCase()}`
    : "/pricelist";

  const bg = isLight ? "#FFF7F0" : "#0D0D0D";
  const textPrimary = isLight ? "#1a1a1a" : "#E8E8E8";
  const textMuted = isLight ? "#8a7a6a" : "#888";
  const accent = isLight ? "#B8860B" : "#FFE600";
  const cardBg = isLight ? "#ffffff" : "#141414";
  const cyan = isLight ? "#0089A0" : "#00E5FF";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";
  const ACCENTS = isLight
    ? ["#B8860B", "#0089A0", "#CC2E89", "#1F9D2E"]
    : ["#FFE600", "#00E5FF", "#FF3CAC", "#39FF14"];

  const btnStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "3px",
    minHeight: "54px",
    padding: "0.7rem 1.25rem",
    textDecoration: "none",
    textAlign: "center",
    borderRadius: "10px",
    transition:
      "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
  };

  const btnFor = (i) => {
    const c = ACCENTS[i % ACCENTS.length];
    return {
      ...btnStyle,
      background: `radial-gradient(ellipse at 70% 15%, ${c}22 0%, ${cardBg}00 60%), ${cardBg}`,
      border: `1px solid ${c}55`,
      color: c,
      "--c": c,
    };
  };

  const onEnter = (e) => {
    const c = e.currentTarget.style.getPropertyValue("--c");
    e.currentTarget.style.borderColor = c;
    e.currentTarget.style.boxShadow = isLight ? "none" : `0 0 16px ${c}40`;
    e.currentTarget.style.transform = "translateY(-2px)";
  };
  const onLeave = (e) => {
    const c = e.currentTarget.style.getPropertyValue("--c");
    e.currentTarget.style.borderColor = `${c}55`;
    e.currentTarget.style.boxShadow = "none";
    e.currentTarget.style.transform = "translateY(0)";
  };

  const content = (l) => (
    <>
      <span
        style={{
          fontWeight: 800,
          fontSize: "clamp(0.75rem, 3.4vw, 0.9rem)",
          letterSpacing: "0.5px",
          textTransform: "uppercase",
        }}
      >
        {l.label}
      </span>
      {l.subtext && (
        <span
          style={{
            fontSize: "clamp(0.58rem, 2.6vw, 0.68rem)",
            color: textMuted,
          }}
        >
          {l.subtext}
        </span>
      )}
    </>
  );

  const renderLink = (l, i) => {
    if (l.type === "pricelist")
      return (
        <Link
          key={i}
          to={pricelistPath}
          style={btnFor(i)}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        >
          {content(l)}
        </Link>
      );

    const href =
      l.type === "wa" ? buildWaLink(l.url || "", waNumber) : safeUrl(l.url);
    if (!href) return null;
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={btnFor(i)}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      >
        {content(l)}
      </a>
    );
  };

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        width: "100%",
        background: bg,
        fontFamily: "'Courier New', Courier, monospace",
        color: textPrimary,
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes jcLinkRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        .jc-link-card { animation: jcLinkRise 0.6s cubic-bezier(.2,.8,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .jc-link-card { animation: none; } }
      `}</style>
      <CircuitBg />
      <CornerGlow />



      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          justifyContent: "center",
          padding: "clamp(1.25rem, 6vw, 3.5rem) 1rem 4rem",
        }}
      >
        <div
          className="jc-link-card"
          style={{
            width: "100%",
            maxWidth: "480px",
            boxSizing: "border-box",
            padding: "2.25rem 1.5rem 2rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            borderRadius: "16px",
            background: `radial-gradient(ellipse at 50% 0%, ${accent}1c 0%, ${cardBg}00 60%), ${cardBg}`,
            border: `1px solid ${isLight ? border : `${accent}45`}`,
            boxShadow: isLight
              ? "0 10px 40px rgba(120,90,30,0.12)"
              : `0 0 40px ${accent}14`,
          }}
        >
          {loading ? (
            <Skel w={96} h={96} r={999} />
          ) : (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: "50%",
                border: `2px solid ${accent}`,
                boxShadow: isLight ? "none" : `0 0 22px ${accent}55`,
                background: `url(${site?.avatar || "/jkc2.webp"}) center/cover`,
                flexShrink: 0,
              }}
            />
          )}

          <h1
            style={{
              margin: "1.1rem 0 0",
              fontSize: "clamp(1.4rem, 6vw, 1.9rem)",
              fontWeight: 900,
              letterSpacing: "-0.5px",
              textTransform: "uppercase",
              textAlign: "center",
              lineHeight: 1,
              color: textPrimary,
            }}
          >
            {loading ? <Skel w={160} h={20} style={{ margin: "0 auto" }} /> : name}
          </h1>

          <div
            style={{
              width: "40px",
              height: "2px",
              background: accent,
              margin: "12px auto 0",
              boxShadow: isLight ? "none" : `0 0 8px ${accent}`,
            }}
          />

          {loading ? (
            <div style={{ width: "80%", marginTop: "0.9rem" }}>
              <Skel h={11} style={{ marginBottom: 8 }} />
              <Skel h={11} w="70%" style={{ margin: "0 auto" }} />
            </div>
          ) : (
            site?.profileBio && (
              <p
                style={{
                  margin: "1rem 0 0",
                  width: "100%",
                  maxWidth: "400px",
                  textAlign: "center",
                  fontSize: "clamp(0.72rem, 3.2vw, 0.82rem)",
                  lineHeight: 1.7,
                  whiteSpace: "pre-line",
                  textWrap: "balance",
                  overflowWrap: "break-word",
                  fontVariantEmoji: "emoji",
                  color: cyan,
                }}
              >
                {site.profileBio}
              </p>
            )
          )}

          {socialIcons.length > 0 && (
            <div
              style={{
                display: "flex",
                gap: "0.6rem",
                marginTop: "1.2rem",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {socialIcons.map((s, i) => {
                const Icon = SOCIAL_ICONS[s.platform];
                const href =
                  s.platform === "whatsapp" && !s.url
                    ? `https://wa.me/${waNumber}`
                    : safeUrl(s.url);
                if (!Icon || !href) return null;
                const c = ACCENTS[i % ACCENTS.length];
                return (
                  <a
                    key={`${s.platform}-${i}`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.platform}
                    style={{
                      color: c,
                      width: 40,
                      height: 40,
                      alignItems: "center",
                      justifyContent: "center",
                      display: "inline-flex",
                      borderRadius: "8px",
                      border: `1px solid ${c}55`,
                      background: `${c}12`,
                      transition: "border-color 0.2s ease, transform 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = c;
                      e.currentTarget.style.transform = "translateY(-2px)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = `${c}55`;
                      e.currentTarget.style.transform = "translateY(0)";
                    }}
                  >
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          )}

          <div
            style={{
              width: "100%",
              marginTop: "1.6rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.8rem",
            }}
          >
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Skel key={i} h={54} r={10} />
                ))
              : links.map(renderLink)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkPage;
