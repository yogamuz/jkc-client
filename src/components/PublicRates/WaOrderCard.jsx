import { orderButtonStyle } from "./publicRates.utils";

const WaOrderCard = ({ href, label, accentColor }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    style={orderButtonStyle(accentColor)}
  >
    {label}
  </a>
);

export default WaOrderCard;
