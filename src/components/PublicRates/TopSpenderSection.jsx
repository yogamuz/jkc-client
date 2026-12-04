import { Skeleton as Skel } from "../ui/Skeleton";
import SpenderCard from "./SpenderCard";

const TopSpenderSection = ({
  site,
  siteLoading,
  topSpenders,
  accent,
  cardBg,
  border,
  textPrimary,
  textMuted,
}) => (
  <div style={{ marginBottom: "1.75rem" }}>
    <h2
      style={{
        textAlign: "center",
        fontSize: "clamp(0.75rem, 3.4vw, 0.9rem)",
        fontWeight: 900,
        letterSpacing: "2px",
        color: accent,
        textTransform: "uppercase",
        margin: "0 0 0.6rem",
      }}
    >
      {siteLoading ? (
        <Skel w="40%" h={14} style={{ margin: "0 auto" }} />
      ) : (
        site?.spenderTitle || "TOP SPENDER"
      )}
    </h2>
    <div
      style={{
        display: "flex",
        gap: "0.4rem",
        alignItems: "flex-end",
        maxWidth: "380px",
        margin: "0 auto",
      }}
    >
      {siteLoading &&
        [2, 1, 3].map((n) => (
          <div
            key={n}
            style={{
              flex: "1 1 0",
              minWidth: 0,
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "8px",
              padding:
                n === 1 ? "0.55rem 0.3rem 0.5rem" : "0.4rem 0.25rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.3rem",
            }}
          >
            <Skel w="40%" h={8} />
            <Skel w={n === 1 ? 52 : 42} h={n === 1 ? 52 : 42} r={999} />
            <Skel w="70%" h={10} />
            <Skel w="50%" h={8} />
          </div>
        ))}
      {topSpenders.map((sp) => (
        <SpenderCard
          key={sp.rank}
          s={sp}
          cardBg={cardBg}
          textPrimary={textPrimary}
          textMuted={textMuted}
        />
      ))}
    </div>
  </div>
);

export default TopSpenderSection;
