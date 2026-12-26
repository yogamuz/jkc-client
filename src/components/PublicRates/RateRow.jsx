import TierIcon from "./TierIcon";
import PromoOrderButton from "./PromoOrderButton";
import WaOrderCard from "./WaOrderCard";
import {
  TIER_BONUS_COLOR,
  buildWaLink,
  formatRupiah,
  getTierIcon,
  normalizeTier,
} from "./publicRates.utils";

const RateRow = ({
  r,
  service,
  cardBg,
  textPrimary,
  textMuted,
  accent,
  waNumber,
  orderMessage,
}) => {
  const tierUpper = normalizeTier(r.tier);
  const tierLower = tierUpper.toLowerCase();
  const isGendong = service === "jokgen";
  const rate = isGendong ? r.rate_store_jokgen : r.rate_store_joki;
  const btnColor = TIER_BONUS_COLOR[tierUpper] || accent;
  const promos = (r.promos || []).filter(
    (p) => (p.service || "joki") === service && p.buyQty > 0 && p.bonusQty > 0,
  );

  return (
    <article
      className="jc-rate-card jc-rate-card-hover"
      style={{
        minWidth: 0,
        "--rate-card-accent": btnColor,
        textAlign: "center",
        background: `radial-gradient(ellipse at 70% 0%, ${btnColor}22 0%, ${cardBg}00 60%), ${cardBg}`,
        borderRadius: "12px",
      }}
    >
      <div className="jc-rate-art" style={{ background: `${btnColor}18` }}>
        <TierIcon src={getTierIcon(r.tier)} alt="" size="65%" />
      </div>
      <div className="jc-rate-details">
        <h2 style={{ margin: 0, color: textPrimary, fontWeight: 900, letterSpacing: "0.03em", fontSize: "clamp(0.58rem, 2.6vw, 0.95rem)", overflowWrap: "anywhere", maxWidth: "100%" }}>
          {tierUpper}
        </h2>
        <div style={{ color: rate > 0 ? btnColor : textMuted, fontWeight: 700, fontSize: rate > 0 ? "clamp(0.65rem, 2.8vw, 1rem)" : "clamp(0.4rem, 2.05vw, 0.8rem)", whiteSpace: "nowrap", maxWidth: "100%" }}>
          {formatRupiah(rate)}
        </div>

        {promos.map((p, idx) => {
          const price = p.price > 0 ? p.price : rate * p.buyQty;
          if (!(price > 0)) return null;

          const label = `${p.buyQty}+${p.bonusQty}`;
          return (
            <PromoOrderButton
              key={`${idx}-${label}`}
              message={isGendong ? `mau jokgen ${tierLower} ${label}` : `mau joko ${tierLower} ${label} dong`}
              label={label}
              price={price}
              accentColor={btnColor}
              waNumber={waNumber}
            />
          );
        })}

        {promos.length === 0 && rate > 0 && (
          <WaOrderCard
            href={buildWaLink(orderMessage || (isGendong ? `mau jokgen ${tierLower} dong` : `mau joko ${tierLower} dong`), waNumber)}
            label="ORDER"
            accentColor={btnColor}
          />
        )}
      </div>
    </article>
  );
};

export default RateRow;