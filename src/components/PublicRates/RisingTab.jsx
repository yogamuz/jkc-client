import { Skeleton as Skel } from "../ui/Skeleton";
import RisingCard from "./RisingCard";

const RisingTab = ({
  siteLoading,
  risingTiers,
  accent,
  cardBg,
  textPrimary,
  textMuted,
  waNumber,
}) => (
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
        Belum ada tier rising yang tersedia.
      </p>
    ) : (
      <div className="jc-rising-grid">
        {risingTiers.map((t, i) => (
          <RisingCard
            key={`${t.name}-${i}`}
            t={t}
            accentFallback={accent}
            cardBg={cardBg}
            textPrimary={textPrimary}
            textMuted={textMuted}
            waNumber={waNumber}
          />
        ))}
      </div>
    )}

    <p
      style={{
        textAlign: "center",
        color: textMuted,
        fontSize: "0.7rem",
        marginTop: "1.5rem",
      }}
    >
      Pilih piala rising yang kamu mau, lalu hubungi admin untuk
      pemesanan.
    </p>
  </>
);

export default RisingTab;
