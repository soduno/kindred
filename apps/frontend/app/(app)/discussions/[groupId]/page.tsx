import type { Metadata } from "next";
import { Suspense } from "react";
import { GroupRoute } from "@/components/discussions/group-route";
import { SkeletonList } from "@/components/ui/skeleton-list";

export const metadata: Metadata = { title: "Group · SoMe" };

export default function GroupDetailRoute({ params }: PageProps<"/discussions/[groupId]">) {
  return (
    <Suspense fallback={<SkeletonList count={3} shape="card" label="Loading group" />}>
      <GroupRoute params={params} />
    </Suspense>
  );
}
