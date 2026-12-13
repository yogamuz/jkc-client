import RankSkeleton from "./RankSkeleton";
import RateRow from "./RateRow";

const RankTab = ({
  service = "joki",
  loading,
  data,
  error,
  cardBg,
  border,
  textPrimary,
  textMuted,
  accent,
  waNumber,
}) => {
  return (
    <>
      {loading && !data && <RankSkeleton cardBg={cardBg} border={border} />}

      {!loading && !data && (
        <p style={{ textAlign: "center", color: error ? "#ff6b6b" : textMuted, fontSize: "0.85rem" }}>
          {error || "Harga belum tersedia."}
        </p>
      )}

      {data && (
        <div className="jc-rising-grid jc-rank-grid">
          {data.rates.map((r) => (
            <RateRow
              key={r.tier}
              r={r}
              service={service}
              cardBg={cardBg}
              textPrimary={textPrimary}
              textMuted={textMuted}
              accent={accent}
              waNumber={waNumber}
            />
          ))}
        </div>
      )}

      <p style={{ textAlign: "center", color: textMuted, fontSize: "0.7rem", marginTop: "1rem" }}>
        Harga per bintang/rank. Hubungi admin untuk pemesanan.
      </p>
    </>
  );
};

export default RankTab;
