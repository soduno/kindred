"use client";

import { PostCard } from "@/components/feed/post-card";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { usePostList } from "@/hooks/feed/use-post-list";
import type { FeedTab } from "@/types/feed";
import "@/scss/components/feed/post-list.scss";

export function PostList({ tab }: { tab: FeedTab }) {
  const list = usePostList(tab);

  if (list.loading) {
    return <SkeletonList count={3} shape="card" label="Loading posts" />;
  }

  if (list.empty) {
    return <p className="post_list_empty">You're all caught up.</p>;
  }

  return (
    <div className="post_list">
      {list.posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
