import WaIcon from "./WaIcon";
import { buildWaLink, formatRupiah } from "./publicRates.utils";

/*
 * ── Tombol order promo, satu tombol per promo ──
 * Ditempatkan di kolom "Joki Rank" atau "Joki Gendong" sesuai layanan
 * promonya (lihat grid 1fr 1fr 1fr di bawah, kolom pertama dikosongkan).
 */
const PromoOrderButton = ({
  message,
  price,
  label,
  accentColor,
  cardBg,
  waNumber,
}) => (
  <a
    href={buildWaLink(message, waNumber)}
    target="_blank"
    rel="noopener noreferrer"
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      justifySelf: "end",
      width: "fit-content",
      maxWidth: "100%",
      gap: "0.3rem",
      textDecoration: "none",
      background: `radial-gradient(ellipse at 70% 15%, ${accentColor}22 0%, ${cardBg}00 60%), ${cardBg}`,
      border: `1px solid ${accentColor}55`,
      borderRadius: "8px",
      padding: "0.4rem 0.55rem",
      transition:
        "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.borderColor = accentColor;
      e.currentTarget.style.boxShadow = `0 0 14px ${accentColor}35`;
      e.currentTarget.style.transform = "translateY(-1px)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.borderColor = `${accentColor}55`;
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.transform = "translateY(0)";
    }}
  >
    <WaIcon color={accentColor} size={11} />
    <span
      style={{
        fontSize: "clamp(0.5rem, 2.1vw, 0.62rem)",
        fontWeight: 800,
        color: accentColor,
        fontFamily: "'Courier New', monospace",
        textTransform: "uppercase",
        letterSpacing: "0.2px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      {label} {formatRupiah(price)}
    </span>
  </a>
);

export default PromoOrderButton;
