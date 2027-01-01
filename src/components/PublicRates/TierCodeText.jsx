import { TIER_ICONS } from "./publicRates.utils";

const TIER_CODE = new RegExp(`:(${Object.keys(TIER_ICONS).join("|")}):`, "i");

// Kode seperti ":epic:" di teks kecil tombol tampil sebagai ikon rank
const TierCodeText = ({ text }) =>
  text.split(TIER_CODE).map((part, k) =>
    k % 2 ? (
      <img
        key={k}
        src={TIER_ICONS[part.toUpperCase()]}
        alt={part.toUpperCase()}
        style={{ display: "inline-block", width: 20, height: 20, margin: "0 2px", objectFit: "contain", verticalAlign: "middle" }}
      />
    ) : (
      part
    ),
  );

export default TierCodeText;
