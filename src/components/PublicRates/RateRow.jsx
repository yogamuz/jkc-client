import TierIcon from "./TierIcon";
import PromoOrderButton from "./PromoOrderButton";
import {
  TIER_BONUS_COLOR,
  formatRupiah,
  getTierIcon,
  normalizeTier,
} from "./publicRates.utils";

const RateRow = ({
  r,
  cardBg,
  border,
  textPrimary,
  textMuted,
  accent,
  waNumber,
}) => {
  const tierUpper = normalizeTier(r.tier);
  const tierLower = tierUpper.toLowerCase();
  const promos = (r.promos || []).filter(
    (p) => p.buyQty > 0 && p.bonusQty > 0,
  );
  // promo dipisah per layanan; promo lama tanpa "service" = joki rank
  const promosJoki = promos.filter(
    (p) => (p.service || "joki") === "joki",
  );
  const promosJokgen = promos.filter(
    (p) => p.service === "jokgen",
  );
  const btnColor = TIER_BONUS_COLOR[tierUpper] || accent;

  return (
    <div
      style={{
        background: cardBg,
        border: `1px solid ${border}`,
        borderRadius: "10px",
        padding: "0.9rem 1rem",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          alignItems: "center",
          gap: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.2rem",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              fontWeight: 700,
              fontSize: "clamp(0.7rem, 3.5vw, 0.9rem)",
              color: textPrimary,
              textTransform: "uppercase",
            }}
          >
            <TierIcon
              src={getTierIcon(r.tier)}
              alt={tierUpper}
            />
            {tierUpper}
          </span>
        </div>
        <span
          style={{
            textAlign: "right",
            color: r.rate_store_joki > 0 ? accent : textMuted,
            fontWeight: 700,
            fontSize:
              r.rate_store_joki > 0
                ? "clamp(0.8rem, 4vw, 1rem)"
                : "clamp(0.65rem, 3vw, 0.75rem)",
          }}
        >
          {formatRupiah(r.rate_store_joki)}
        </span>
        <span
          style={{
            textAlign: "right",
            color: r.rate_store_jokgen > 0 ? accent : textMuted,
            fontWeight: 700,
            fontSize:
              r.rate_store_jokgen > 0 ? "1rem" : "0.75rem",
          }}
        >
          {formatRupiah(r.rate_store_jokgen)}
        </span>
      </div>

      {promos.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "0.75rem",
            marginTop: "0.6rem",
          }}
        >
          {/* spacer, sejajar dengan kolom Tier */}
          <div />

          {/* promo Joki Rank, sejajar dengan kolom Joki Rank */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "0.4rem",
            }}
          >
            {promosJoki.map((p, idx) => {
              const price =
                p.price > 0
                  ? p.price
                  : r.rate_store_joki * p.buyQty;
              return price > 0 ? (
                <PromoOrderButton
                  key={`joki-${idx}-${p.buyQty}-${p.bonusQty}`}
                  message={`mau joko ${tierLower} ${p.buyQty}+${p.bonusQty} dong`}
                  label={`${p.buyQty}+${p.bonusQty}`}
                  price={price}
                  accentColor={btnColor}
                  cardBg={cardBg}
                  waNumber={waNumber}
                />
              ) : null;
            })}
          </div>

          {/* promo Joki Gendong, sejajar dengan kolom Joki Gendong */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "0.4rem",
            }}
          >
            {promosJokgen.map((p, idx) => {
              const price =
                p.price > 0
                  ? p.price
                  : r.rate_store_jokgen * p.buyQty;
              return price > 0 ? (
                <PromoOrderButton
                  key={`jokgen-${idx}-${p.buyQty}-${p.bonusQty}`}
                  message={`mau jokgen ${tierLower} ${p.buyQty}+${p.bonusQty}`}
                  label={`${p.buyQty}+${p.bonusQty}`}
                  price={price}
                  accentColor={btnColor}
                  cardBg={cardBg}
                  waNumber={waNumber}
                />
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default RateRow;
