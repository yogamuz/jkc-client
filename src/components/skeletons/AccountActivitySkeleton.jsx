import { Skeleton } from "../ui/Skeleton";
import { Card, HeaderSkeleton, PageWrap, TableSkeleton } from "./parts";

export const ActivityLoadingContent = ({ ownerView = false, cardCount = 6 }) => (
  <div className="@container" role="status" aria-label="Memuat rekap">
    <div className={`grid grid-cols-2 gap-2 @min-[480px]:gap-3 ${cardCount === 4 ? "@min-[640px]:grid-cols-4" : "@min-[480px]:grid-cols-3"}`} style={{ marginBottom: "1.5rem" }}>
      {Array.from({ length: cardCount }, (_, index) => (
        <Card key={index} style={{ display: "grid", gap: "12px" }}>
          <Skeleton w="55%" h={12} />
          <Skeleton w="65%" h={24} />
        </Card>
      ))}
    </div>
    {ownerView && <div className="flex justify-end" style={{ marginBottom: "0.75rem" }}><Skeleton w={132} h={34} /></div>}
    <div className="flex flex-wrap items-end gap-2" style={{ marginBottom: "0.75rem" }}>
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} style={{ display: "grid", gap: "3px" }}>
          <Skeleton w={48} h={8} />
          <Skeleton w={132} h={34} />
        </div>
      ))}
    </div>
    <TableSkeleton cols={ownerView ? 7 : 6} rows={5} />
  </div>
);

export const AccountActivitySkeleton = ({ ownerView = false, cardCount }) => (
  <PageWrap>
    <HeaderSkeleton />
    <ActivityLoadingContent ownerView={ownerView} cardCount={cardCount} />
  </PageWrap>
);

export const AdminPaymentsSkeleton = () => (
  <PageWrap>
    <HeaderSkeleton />
    <TableSkeleton cols={3} rows={5} widths={["45%", "65%", "60%"]} />
  </PageWrap>
);

export const ActiveRatesSkeleton = () => (
  <Card style={{ display: "grid", gap: "0.75rem" }} aria-hidden="true">
    <Skeleton w={150} h={12} />
    <TableSkeleton cols={5} rows={5} />
  </Card>
);

export const RateDashboardSkeleton = () => (
  <PageWrap>
    <HeaderSkeleton />
    <ActiveRatesSkeleton />
  </PageWrap>
);
