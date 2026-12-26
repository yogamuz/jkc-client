import { buildWaLink, formatRupiah, orderButtonStyle } from "./publicRates.utils";

/*
 * ── Tombol order promo, satu tombol per promo ──
 */
const PromoOrderButton = ({
  message,
  price,
  label,
  accentColor,
  waNumber,
}) => (
  <div style={{ alignSelf: "stretch" }}>
    <a
      className="jc-rate-promo"
      href={buildWaLink(message, waNumber)}
      target="_blank"
      rel="noopener noreferrer"
      style={orderButtonStyle(accentColor)}
    >
      ORDER {label}
    </a>
    {/* Harga promo di luar tombol supaya tombolnya tetap satu baris */}
    <div style={{ marginTop: "0.25rem", color: accentColor, fontWeight: 700, fontSize: "clamp(0.5rem, 2.2vw, 0.7rem)", whiteSpace: "nowrap" }}>
      {formatRupiah(price)}
    </div>
  </div>
);

export default PromoOrderButton;