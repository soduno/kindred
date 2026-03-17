"use client";

import { PendingWallPosts } from "@/components/profile/pending-wall-posts";
import { WallPostCard } from "@/components/profile/wall-post-card";
import { Icon } from "@/components/ui/icon";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useWallFeed } from "@/hooks/profile/use-wall-feed";
import type { ProfileTab } from "@/types/wall";
import "@/scss/components/profile/wall-feed.scss";

export function WallFeed({ tab }: { tab: ProfileTab }) {
  const feed = useWallFeed(tab);

  return (
    <div className="wall_feed">
      {feed.showAudience && (
        <p className="wall_feed_audience">
          <Icon name="info" size="sm" />
          <span>
            Visitors see: <strong className="wall_feed_audience_value">{feed.audienceSentence}</strong>
          </span>
        </p>
      )}
      {feed.pending.length > 0 && (
        <PendingWallPosts posts={feed.pending} onApprove={feed.onApprove} onDecline={feed.onDecline} />
      )}
      {feed.loading && <SkeletonList count={3} shape="card" label="Loading wall" />}
      {feed.empty && <p className="wall_feed_empty">{feed.emptyText}</p>}
      {feed.posts.map((post) => (
        <WallPostCard key={post.id} post={post} onRemove={feed.onRemove} />
      ))}
    </div>
  );
}
