import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, EyeOff } from "lucide-react";
import { getLinkAccentColor, getLinkSubtextColor } from "../constants/linkAccents";
import {
  FaInstagram,
  FaTiktok,
  FaYoutube,
  FaWhatsapp,
  FaTelegramPlane,
  FaFacebook,
  FaUser,
} from "react-icons/fa";
import CircuitBg from "../components/ui/CircuitBg";
import CornerGlow from "../components/ui/CornerGlow";
import { useTheme } from "../context/ThemeContext";
import usePreviewFrame from "../hooks/usePreviewFrame";
import { getPublicSite, trackLinkClick } from "../services/siteService";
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

const FOLLOWER_COUNT_FORMAT = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const SOCIAL_ICONS = {
  instagram: FaInstagram,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  whatsapp: FaWhatsapp,
  telegram: FaTelegramPlane,
  facebook: FaFacebook,
};
const SOCIAL_COLORS = {
  instagram: "#E1306C",
  youtube: "#FF0033",
  whatsapp: "#25D366",
  telegram: "#229ED9",
  facebook: "#1877F2",
};

const buildWaLink = (message, number = WA_NUMBER) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

// Hanya http(s) yang boleh jadi link keluar
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

// Platform donate yang dikenali dari alamatnya (nama & logo tombol otomatis)
const DONATE_PLATFORMS = {
  "saweria.co": { label: "SAWERIA", icon: "/assets/saweria.webp", accent: "yellow" },
  "sociabuzz.com": { label: "SOCIABUZZ", icon: "/assets/sociabuzz.webp", accent: "green" },
};

// url tombol "panel": satu alamat per baris
const getDonateLinks = (url) =>
  (url || "")
    .split(/\s+/)
    .filter(safeUrl)
    .map((href, _, all) => {
      const host = href.replace(/^https?:\/\/(www\.)?/i, "").split(/[/?#:]/)[0].toLowerCase();
      return { href, label: all.length > 1 ? host : "DONATE", accent: "yellow", ...DONATE_PLATFORMS[host] };
    });

// Baris deskripsi seperti "6 Game: 50K" tampil sebagai baris harga (nama kiri, harga kanan).
// Jam seperti "Live: 20:00 - 04:00" bukan harga, tetap jadi teks biasa.
const PRICE_LINE = /^([^:]+?)\s*:\s*((?:rp\.?\s*)?\d[^\s:]*)$/i;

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

  const contentRef = usePreviewFrame();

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
  const accent = isLight ? "#B8860B" : "#FFE600";
  const cardBg = isLight ? "#ffffff" : "#141414";
  const cyan = isLight ? "#0089A0" : "#00E5FF";
  const border = isLight ? "#e5d9c8" : "#2a2a2a";

  const btnStyle = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "3px",
    position: "relative",
    width: "100%",
    boxSizing: "border-box",
    minHeight: "54px",
    padding: "0.7rem 1.25rem",
    textDecoration: "none",
    textAlign: "center",
    fontFamily: "inherit",
    lineHeight: "inherit",
    borderRadius: "10px",
    transition:
      "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
  };

  const btnFor = (i, iconUrl, accentColor) => {
    const c = getLinkAccentColor(accentColor, i, isLight);
    return {
      ...btnStyle,
      ...(iconUrl && {
        paddingInlineStart: "clamp(2.5rem, 11vw, 3.25rem)",
        paddingInlineEnd: "clamp(1.5rem, 7vw, 3.25rem)",
      }),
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

  const content = (l, iconUrl, buttonAccent) => (
    <>
      {iconUrl && (
        <img
          src={iconUrl}
          alt=""
          width={32}
          height={32}
          style={{ position: "absolute", insetInlineStart: "0.5rem", top: "50%", transform: "translateY(-50%)", borderRadius: "50%", objectFit: "cover" }}
        />
      )}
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
            fontFamily: "system-ui, sans-serif",
            fontSize: "clamp(0.55rem, 2.65vw, 0.68rem)",
            maxWidth: "100%",
            overflowWrap: "anywhere",
            color: getLinkSubtextColor(l.subtextColor, isLight, buttonAccent),
          }}
        >
          {l.subtext}
        </span>
      )}
    </>
  );

  const renderLink = (l, i) => {
    const iconUrl = safeUrl(l.iconUrl);
    const style = btnFor(i, iconUrl, l.accentColor);
    const linkContent = content(l, iconUrl, style["--c"]);
    if (l.isDisabled) {
      return (
        <button key={i} type="button" disabled title="Unavailable" style={{ ...style, appearance: "none", cursor: "not-allowed" }}>
          {linkContent}
          <EyeOff
            aria-hidden="true"
            size={14}
            style={{ position: "absolute", insetInlineEnd: "0.45rem", top: "50%", transform: "translateY(-50%)", color: "currentColor" }}
          />
        </button>
      );
    }
    if (l.type === "pricelist")
      return (
        <Link
          key={i}
          to={pricelistPath}
          style={style}
          onClick={() => site && trackLinkClick(l.label)}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
        >
          {linkContent}
        </Link>
      );

    const donateLinks = l.type === "panel" ? getDonateLinks(l.url) : [];
    const href =
      l.type === "panel" ? donateLinks[0]?.href : l.type === "wa" ? buildWaLink(l.url || "", waNumber) : safeUrl(l.url);
    if (!href) return null;
    if (l.type === "panel") {
      const c = style["--c"];
      return (
        <details
          key={i}
          className="jc-link-panel"
          onToggle={(e) => e.currentTarget.open && site && trackLinkClick(l.label)}
        >
          <summary
            style={{ ...style, cursor: "pointer" }}
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
          >
            {linkContent}
            <ChevronDown
              aria-hidden="true"
              className="jc-link-chevron"
              size={16}
              style={{ position: "absolute", insetInlineEnd: "0.6rem", top: "calc(50% - 8px)" }}
            />
          </summary>
          <div
            style={{
              marginTop: "0.4rem",
              padding: "1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.9rem",
              border: `1px solid ${c}55`,
              borderRadius: "10px",
              background: `${c}0d`,
            }}
          >
            {l.description && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(max(120px, 34%), 1fr))",
                  gap: "0.45rem 0.9rem",
                  fontSize: "clamp(0.68rem, 3vw, 0.8rem)",
                  lineHeight: 1.5,
                  overflowWrap: "anywhere",
                  color: textPrimary,
                }}
              >
                {l.description.split(/\r?\n/).map((line, k) => {
                  const price = PRICE_LINE.exec(line.trim());
                  const lineIcon = l.descriptionIcons?.[k];
                  const icon = lineIcon && (
                    <img
                      src={lineIcon}
                      alt=""
                      style={{ width: "clamp(18px, 5.5vw, 10px)", aspectRatio: "1", objectFit: "contain", flexShrink: 0 }}
                    />
                  );
                  return price ? (
                    <div
                      key={k}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.4rem",
                        paddingBottom: icon ? "0.35rem" : 0,
                        borderBottom: `1px dashed ${border}`,
                      }}
                    >
                      <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", minWidth: 0 }}>
                        {icon}
                        <span>{price[1]}</span>
                      </span>{" "}
                      <strong style={{ color: accent, whiteSpace: "nowrap" }}>{price[2]}</strong>
                    </div>
                  ) : (
                    <div
                      key={k}
                      style={{
                        gridColumn: "1 / -1",
                        textAlign: "center",
                        ...(icon && { display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem" }),
                      }}
                    >
                      {icon}
                      {icon ? <span>{line}</span> : line}
                    </div>
                  );
                })}
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "0.6rem" }}>
            {donateLinks.map((d, k) => (
              <a
                key={k}
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...btnFor(k, null, d.accent),
                  flexDirection: "row",
                  gap: "0.4rem",
                  minHeight: "46px",
                  padding: "0.5rem",
                  fontWeight: 800,
                  fontSize: "clamp(0.6rem, 3vw, 0.8rem)",
                  overflowWrap: "anywhere",
                }}
                onMouseEnter={onEnter}
                onMouseLeave={onLeave}
              >
                {d.icon && (
                  <img src={d.icon} alt="" width={24} height={24} style={{ flexShrink: 0 }} />
                )}
                {d.label}
              </a>
            ))}
            </div>
          </div>
        </details>
      );
    }
    return (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={style}
        onClick={() => site && trackLinkClick(l.label)}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
      >
        {linkContent}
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
        @keyframes jcFollowerRise {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .jc-follower-badge { animation: jcFollowerRise 0.35s ease-out 0.18s both; }
        .jc-link-panel summary::-webkit-details-marker { display: none; }
        .jc-link-chevron { transition: transform 0.2s ease; }
        .jc-link-panel[open] .jc-link-chevron { transform: rotate(180deg); }
        @media (prefers-reduced-motion: reduce) {
          .jc-link-card, .jc-follower-badge { animation: none; }
          .jc-link-chevron { transition: none; }
        }
      `}</style>
      <CircuitBg />
      <CornerGlow />



      <div
        ref={contentRef}
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1rem",
          padding: "clamp(1.25rem, 6vw, 3.5rem) 1rem 4rem",
        }}
      >
        <div
          className="jc-link-card"
          style={{
            width: "100%",
            maxWidth: "480px",
            boxSizing: "border-box",
            padding: "2.25rem clamp(0.875rem, 4vw, 1.5rem) 2rem",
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
                const isWhatsApp = s.platform === "whatsapp";
                const href =
                  isWhatsApp && !s.url
                    ? `https://wa.me/${waNumber}`
                    : safeUrl(s.url);
                if (!Icon || !href) return null;
                const c = s.platform === "tiktok"
                  ? (isLight ? "#111111" : "#FFFFFF")
                  : SOCIAL_COLORS[s.platform];
                const hasFollowerCount =
                  !isWhatsApp &&
                  Number.isSafeInteger(s.followerCount) &&
                  s.followerCount >= 0;
                return (
                  <a
                    key={`${s.platform}-${i}`}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      isWhatsApp
                        ? "Chat via WhatsApp"
                        : hasFollowerCount
                          ? `${s.platform}, ${s.followerCount.toLocaleString("id-ID")} follower`
                          : s.platform
                    }
                    style={{
                      position: "relative",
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
                    {hasFollowerCount && (
                      <span
                        aria-hidden="true"
                        className="jc-follower-badge"
                        style={{
                          position: "absolute",
                          top: "-0.45rem",
                          right: "-0.3rem",
                          padding: "0.1rem 0.3rem",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.15rem",
                          borderRadius: "999px",
                          background: c,
                          color: s.platform === "tiktok" && isLight ? "#fff" : "#111",
                          fontSize: "0.6rem",
                          fontWeight: 700,
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <FaUser size={8} />
                        {s.followerCount >= 1000
                          ? `${Math.floor(s.followerCount / 1000)}k+`
                          : FOLLOWER_COUNT_FORMAT.format(s.followerCount)}
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Tombol link: kotak sendiri, terpisah dari profil & sosmed */}
        {(loading || links.length > 0) && (
          <div
            className="jc-link-card"
            style={{
              width: "100%",
              maxWidth: "480px",
              boxSizing: "border-box",
              padding: "clamp(0.875rem, 4vw, 1.5rem)",
              display: "flex",
              flexDirection: "column",
              gap: "0.8rem",
              borderRadius: "16px",
              background: cardBg,
              border: `1px solid ${border}`,
            }}
          >
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <Skel key={i} h={54} r={10} />
                ))
              : links.map(renderLink)}
          </div>
        )}
      </div>
    </div>
  );
};

export default LinkPage;
