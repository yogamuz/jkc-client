import RankSkeleton from "./RankSkeleton";
import RateRow from "./RateRow";
import WaOrderCard from "./WaOrderCard";
import { buildWaLink } from "./publicRates.utils";

const RankTab = ({
  loading,
  data,
  error,
  cardBg,
  border,
  textPrimary,
  textMuted,
  accent,
  cyan,
  magenta,
  waNumber,
}) => (
  <>
    {loading && !data && <RankSkeleton cardBg={cardBg} border={border} />}

      {error && !data && (
        <p
          style={{
            textAlign: "center",
            color: "#ff6b6b",
            fontSize: "0.85rem",
          }}
        >
          {error}
        </p>
      )}

      {data && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: "0.75rem",
              padding: "0 0.25rem",
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "1px",
              color: textPrimary,
              textTransform: "uppercase",
            }}
          >
            <span style={{ color: textPrimary }}>Tier</span>
            <span style={{ textAlign: "right", color: cyan }}>
              Joki Rank
            </span>
            <span style={{ textAlign: "right", color: magenta }}>
              Joki Gendong
            </span>
          </div>

        {data.rates.map((r) => (
          <RateRow
            key={r.tier}
            r={r}
            cardBg={cardBg}
            border={border}
            textPrimary={textPrimary}
            textMuted={textMuted}
            accent={accent}
            waNumber={waNumber}
          />
        ))}
      </div>
    )}

      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          gap: "0.5rem",
          marginTop: "1.5rem",
        }}
      >
        <WaOrderCard
          href={buildWaLink("mau joko rank dong", waNumber)}
          label="JOKI RANK"
          accentColor={cyan}
          cardBg={cardBg}
        />

        <WaOrderCard
          href={buildWaLink("mau jokgen dong", waNumber)}
          label="JOKI GENDONG"
          accentColor={magenta}
          cardBg={cardBg}
        />

      </div>

      <p
        style={{
          textAlign: "center",
          color: textMuted,
          fontSize: "0.7rem",
          marginTop: "1rem",
        }}
      >
        Harga per bintang/rank. Hubungi admin untuk pemesanan.
      </p>
  </>
);

export default RankTab;
