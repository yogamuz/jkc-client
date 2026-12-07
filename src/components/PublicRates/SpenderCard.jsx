import { useState, useEffect } from "react";
import { Skeleton as Skel } from "../ui/Skeleton";
import { summaryCardValue } from "../ui/summaryCard.styles";
import { PODIUM_COLORS, formatRupiah, socialHref } from "./publicRates.utils";

const SpenderCard = ({ s, cardBg, textPrimary, textMuted }) => {
  const color = PODIUM_COLORS[s.rank] || "#888";
  const first = s.rank === 1;
  const size = first ? 52 : 42;
  const totalLabel = s.total == null ? null : formatRupiah(s.total);
  const [avatarReady, setAvatarReady] = useState(!s.avatar);
  useEffect(() => {
    if (!s.avatar) return undefined;
    let active = true;
    const img = new Image();
    img.onload = img.onerror = () => {
      if (active) setAvatarReady(true);
    };
    img.src = s.avatar;
    return () => {
      active = false;
    };
  }, [s.avatar]);
  return (
    <div
      className={first ? "jc-spender jc-first" : "jc-spender"}
      style={{
        "--c": color,
        animationDelay: `${s.rank === 1 ? 0.25 : s.rank === 2 ? 0.1 : 0.4}s`,
        flex: "1 1 0",
        minWidth: 0,
        containerType: "inline-size",
        order: s.rank === 1 ? 2 : s.rank === 2 ? 1 : 3,
        alignSelf: "flex-end",
        textAlign: "center",
        background: `radial-gradient(ellipse at 50% 0%, ${color}22 0%, ${cardBg}00 65%), ${cardBg}`,
        border: `1px solid ${color}66`,
        borderRadius: "8px",
        padding: first ? "0.55rem 0.3rem 0.5rem" : "0.4rem 0.25rem 0.4rem",
      }}
    >
      <div
        className={first ? "jc-rank" : undefined}
        style={{
          fontSize: "0.58rem",
          fontWeight: 900,
          color,
          letterSpacing: "1px",
          marginBottom: "0.3rem",
        }}
      >
        TOP {s.rank}
      </div>
      {!avatarReady ? (
        <Skel w={size} h={size} r={999} style={{ margin: "0 auto 0.3rem" }} />
      ) : (
        <div
          className={first ? "jc-avatar-first" : undefined}
          style={{
            width: size,
            height: size,
            borderRadius: "50%",
            margin: "0 auto 0.3rem",
            border: `2px solid ${color}`,
            background: s.avatar
              ? `url(${s.avatar}) center/cover`
              : `${color}22`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 900,
            fontSize: first ? "1.1rem" : "0.9rem",
            color,
          }}
        >
          {!s.avatar && s.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div
        style={{
          fontWeight: 800,
          fontSize: "clamp(0.55rem, 2.6vw, 0.7rem)",
          color: textPrimary,
          textTransform: "uppercase",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          padding: "0 0.2rem",
        }}
      >
        {s.name}
      </div>
      {totalLabel !== null && (
        <div
          style={{
            ...summaryCardValue(totalLabel, { compact: true }),
            color,
            marginTop: "0.1rem",
          }}
        >
          {totalLabel}
        </div>
      )}
      {s.socials?.length > 0 && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0.2rem",
            marginTop: "0.35rem",
          }}
        >
          {s.socials.map((soc) => (
            <a
              key={`${soc.platform}-${soc.url}`}
              href={socialHref(soc.platform, soc.url)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: "0.48rem",
                fontWeight: 800,
                color: textMuted,
                textDecoration: "none",
                border: `1px solid ${color}55`,
                borderRadius: "999px",
                padding: "1px 5px",
                textTransform: "uppercase",
              }}
            >
              {soc.platform}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default SpenderCard;
