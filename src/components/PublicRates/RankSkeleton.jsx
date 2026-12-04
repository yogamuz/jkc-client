import { Skeleton as Skel } from "../ui/Skeleton";

const RankSkeleton = ({ cardBg, border }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "0.75rem",
    }}
  >
    {Array.from({ length: 7 }).map((_, i) => (
      <div
        key={i}
        style={{
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: "10px",
          padding: "0.9rem 1rem",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          alignItems: "center",
          gap: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
          }}
        >
          <Skel w={32} h={32} r={6} style={{ flexShrink: 0 }} />
          <Skel w="60%" h={12} />
        </div>
        <Skel w="70%" h={14} style={{ marginLeft: "auto" }} />
        <Skel w="70%" h={14} style={{ marginLeft: "auto" }} />
      </div>
    ))}
  </div>
);

export default RankSkeleton;
