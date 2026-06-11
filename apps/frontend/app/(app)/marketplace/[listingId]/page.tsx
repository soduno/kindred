import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingRoute } from "@/components/marketplace/listing-route";
import { SkeletonList } from "@/components/ui/skeleton-list";

export const metadata: Metadata = { title: "Listing · SoMe" };

export default function ListingDetailRoute({ params }: PageProps<"/marketplace/[listingId]">) {
  return (
    <Suspense fallback={<SkeletonList count={2} shape="card" label="Loading listing" />}>
      <ListingRoute params={params} />
    </Suspense>
  );
}
