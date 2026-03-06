import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicProfileRoute } from "@/components/profile/public-profile-route";
import { SkeletonList } from "@/components/ui/skeleton-list";

export const metadata: Metadata = { title: "Profile · SoMe" };

export default function UserProfileRoute({ params }: PageProps<"/u/[handle]">) {
  return (
    <Suspense fallback={<SkeletonList count={3} shape="card" label="Loading profile" />}>
      <PublicProfileRoute params={params} />
    </Suspense>
  );
}
