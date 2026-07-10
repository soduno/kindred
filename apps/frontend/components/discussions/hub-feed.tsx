"use client";

import Link from "next/link";
import { JoinedGroupChips } from "@/components/discussions/joined-group-chips";
import { ThreadCard } from "@/components/discussions/thread-card";
import { Avatar } from "@/components/ui/avatar";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useHubFeed } from "@/hooks/discussions/use-hub-feed";
import "@/scss/components/discussions/hub-feed.scss";

export function HubFeed() {
  const feed = useHubFeed();

  return (
    <div className="hub_feed">
      <JoinedGroupChips groups={feed.joined} />
      {feed.startHref && (
        <div className="hub_feed_start">
          <Avatar initials={feed.initials} tone={feed.tone} size="sm" />
          <Link className="hub_feed_start_link" href={feed.startHref}>
            Start a discussion in one of your groups…
          </Link>
        </div>
      )}
      <div className="hub_feed_heading">
        <h2 className="hub_feed_title">Latest from your groups</h2>
        <span className="hub_feed_hint">Sorted by new activity</span>
      </div>
      {feed.loading && <SkeletonList count={3} shape="card" label="Loading discussions" />}
      {feed.empty && <p className="hub_feed_empty">Join a group and its newest posts show up here.</p>}
      {feed.threads.map((thread, index) => (
        <ThreadCard key={thread.id} thread={thread} canReact initiallyOpen={index === 0} />
      ))}
    </div>
  );
}
