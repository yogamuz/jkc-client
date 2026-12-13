import WaIcon from "./WaIcon";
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
    style={{
      ...orderButtonStyle(accentColor),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "0.25rem",
    }}
  >
    <WaIcon color={accentColor} size={11} />
    <span style={{ minWidth: 0 }}>{label} {formatRupiah(price)}</span>
  </a>
);

export default PromoOrderButton;
