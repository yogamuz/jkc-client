import { Skeleton as Skel } from "../ui/Skeleton";
import RisingCard from "./RisingCard";
import RateRow from "./RateRow";
import { normalizeTier } from "./publicRates.utils";

const RisingTab = ({
  siteLoading,
  risingTiers,
  accent,
  cardBg,
  textPrimary,
  textMuted,
  waNumber,
  service = "rising",
}) => {
  // Paket dengan acuan rank tampil seperti kartu Rank, paket biasa di bawahnya
  const rankTiers = risingTiers.filter((t) => t.tier);
  const plainTiers = risingTiers.filter((t) => !t.tier);
  return (
  <>
    {siteLoading ? (
      <div className="jc-rising-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skel key={i} h={200} r={12} />
        ))}
      </div>
    ) : risingTiers.length === 0 ? (
      <p
        style={{
          textAlign: "center",
          color: textMuted,
          fontSize: "0.8rem",
        }}
      >
        {service === "rising"
          ? "Belum ada tier rising yang tersedia."
          : `Belum ada paket ${service} yang tersedia.`}
      </p>
    ) : (
      <>
      {rankTiers.length > 0 && (
        <div className="jc-rising-grid jc-rank-grid">
          {rankTiers.map((t) => (
            <RateRow
              key={t.tier}
              r={{ tier: t.tier, rate_store_joki: t.price }}
              service="joki"
              cardBg={cardBg}
              textPrimary={textPrimary}
              textMuted={textMuted}
              accent={accent}
              waNumber={waNumber}
              orderMessage={`mau joki ${service} ${normalizeTier(t.tier)}`}
            />
          ))}
        </div>
      )}
      {plainTiers.length > 0 && (
      <div className="jc-rising-grid" style={{ marginTop: rankTiers.length > 0 ? "1rem" : 0 }}>
        {plainTiers.map((t, i) => (
          <RisingCard
            key={`${t.name}-${i}`}
            t={t}
            accentFallback={accent}
            cardBg={cardBg}
            textPrimary={textPrimary}
            textMuted={textMuted}
            waNumber={waNumber}
            service={service}
          />
        ))}
      </div>
      )}
      </>
    )}

    <p
      style={{
        textAlign: "center",
        color: textMuted,
        fontSize: "0.7rem",
        marginTop: "1.5rem",
      }}
    >
      {service === "rising"
        ? "Pilih piala rising yang kamu mau, lalu hubungi admin untuk pemesanan."
        : "Pilih paket yang kamu mau, lalu hubungi admin untuk pemesanan."}
    </p>
  </>
  );
};

export default RisingTab;
