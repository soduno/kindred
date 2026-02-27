import type { Metadata } from "next";
import { Suspense } from "react";
import { PostRoute } from "@/components/post/post-route";
import { SkeletonList } from "@/components/ui/skeleton-list";

export const metadata: Metadata = { title: "Post · SoMe" };

export default function PostDetailRoute({ params }: PageProps<"/posts/[postId]">) {
  return (
    <Suspense fallback={<SkeletonList count={2} shape="card" label="Loading post" />}>
      <PostRoute params={params} />
    </Suspense>
  );
}
