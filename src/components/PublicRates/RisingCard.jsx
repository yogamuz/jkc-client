import { useState } from "react";
import { Skeleton as Skel } from "../ui/Skeleton";
import { summaryCardValue } from "../ui/summaryCard.styles";
import {
  ICON_ACCENT,
  RISING_IMG,
  buildWaLink,
  formatRupiah,
} from "./publicRates.utils";

/* ── Kartu Joki Rising (piala + harga + tombol order) ── */
const RisingCard = ({
  t,
  accentFallback,
  cardBg,
  textPrimary,
  textMuted,
  waNumber,
}) => {
  const c = ICON_ACCENT[t.icon] || accentFallback;
  const [ready, setReady] = useState(false);
  const disabled = !(t.price > 0);
  const priceLabel = formatRupiah(t.price);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: "12px",
        overflow: "hidden",
        background: `radial-gradient(ellipse at 70% 0%, ${c}22 0%, ${cardBg}00 60%), ${cardBg}`,
        border: `1px solid ${c}55`,
        transition:
          "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = c;
        e.currentTarget.style.boxShadow = `0 0 18px ${c}35`;
        e.currentTarget.style.transform = "translateY(-3px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${c}55`;
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "3 / 4",
          background: `${c}18`,
        }}
      >
        {!ready && (
          <Skel
            w="100%"
            h="100%"
            r={0}
            style={{ position: "absolute", inset: 0 }}
          />
        )}
        <img
          src={RISING_IMG[t.icon] || RISING_IMG.merah}
          alt={t.name}
          loading="lazy"
          onLoad={() => setReady(true)}
          onError={() => setReady(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 35%",
            display: "block",
            opacity: ready ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        />
      </div>

      <div
        style={{
          padding: "clamp(0.45rem, 2vw, 0.8rem) clamp(0.3rem, 1.8vw, 0.75rem) clamp(0.5rem, 2vw, 0.9rem)",
          textAlign: "center",
          containerType: "inline-size",
        }}
      >
        <div
          style={{
            fontSize: "clamp(0.55rem, 2.6vw, 0.95rem)",
            fontWeight: 900,
            color: textPrimary,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
            overflowWrap: "anywhere",
          }}
        >
          {t.name}
        </div>
        <div
          style={{
            marginTop: "4px",
            ...summaryCardValue(priceLabel, { compact: true }),
            color: disabled ? textMuted : c,
          }}
        >
          {priceLabel}
        </div>
        {!disabled && (
          <a
            href={buildWaLink(`mau joki rising ${t.name}`, waNumber)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "block",
              marginTop: "clamp(0.4rem, 1.8vw, 0.7rem)",
              padding: "0.35rem 0.2rem",
              borderRadius: "8px",
              textDecoration: "none",
              fontSize: "clamp(0.5rem, 2.2vw, 0.65rem)",
              fontWeight: 900,
              letterSpacing: "1px",
              color: c,
              border: `1px solid ${c}66`,
              background: `${c}12`,
            }}
          >
            ORDER
          </a>
        )}
      </div>
    </div>
  );
};

export default RisingCard;
