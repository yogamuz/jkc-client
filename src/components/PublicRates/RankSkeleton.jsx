import { Skeleton as Skel } from "../ui/Skeleton";

const RankSkeleton = ({ cardBg, border }) => (
  <div className="jc-rising-grid jc-rank-grid" aria-busy="true" aria-label="Memuat harga">
    {Array.from({ length: 7 }).map((_, i) => (
      <div
        key={i}
        className="jc-rate-card"
        style={{
          background: cardBg,
          border: `1px solid ${border}`,
          borderRadius: "12px",
        }}
      >
        <div className="jc-rate-art">
          <Skel w="65%" h="auto" r={6} style={{ aspectRatio: "1" }} />
        </div>
        <div className="jc-rate-details">
          <Skel w="60%" h={12} />
          <Skel w="70%" h={14} />
        </div>
      </div>
    ))}
  </div>
);

export default RankSkeleton;
