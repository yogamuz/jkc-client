import { Skeleton as Skel } from "../ui/Skeleton";

const SpenderSkeleton = ({ C }) => (
  <div
    style={{
      border: `1px solid ${C.border}`,
      background: C.panel,
      padding: "1rem",
      display: "flex",
      gap: "1rem",
    }}
  >
    <Skel w={72} h={72} r={999} style={{ flexShrink: 0 }} />
    <div style={{ flex: 1, display: "grid", gap: "0.6rem", alignContent: "start" }}>
      <Skel w="55%" h={16} />
      <Skel w="45%" h={22} />
      <Skel h={30} />
      <Skel h={30} />
      <Skel h={30} />
    </div>
  </div>
);

export default SpenderSkeleton;
