import { Skeleton } from "../ui/Skeleton";
import { PageWrap, HeaderSkeleton, Card, TableSkeleton } from "./parts";

// Layout: header -> form tambah admin (inline) -> tabel admin
const AdminsSkeleton = () => (
  <PageWrap>
    <HeaderSkeleton />
    <Card style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
      <Skeleton w={160} h={34} />
      <Skeleton w={160} h={34} />
      <Skeleton w={112} h={34} />
    </Card>
    <TableSkeleton cols={8} rows={5} widths={["25%", "75%", "85%", "60%", "50%", "85%", "70%", "65%"]} />
  </PageWrap>
);

export default AdminsSkeleton;