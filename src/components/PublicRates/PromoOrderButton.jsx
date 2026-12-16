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
  <a
    className="jc-rate-promo"
    href={buildWaLink(message, waNumber)}
    target="_blank"
    rel="noopener noreferrer"
    style={orderButtonStyle(accentColor)}
  >
    <span>ORDER {label}</span> <span>{formatRupiah(price)}</span>
  </a>
);

export default PromoOrderButton;