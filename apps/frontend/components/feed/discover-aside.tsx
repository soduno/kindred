"use client";

import { GroupActivityList } from "@/components/feed/group-activity-list";
import { PeopleSuggestions } from "@/components/feed/people-suggestions";
import { StoryStrip } from "@/components/feed/story-strip";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useDiscoverAside } from "@/hooks/feed/use-discover-aside";
import "@/scss/components/feed/discover-aside.scss";

export function DiscoverAside() {
  const aside = useDiscoverAside();

  return (
    <aside className="discover_aside" aria-label="Around you">
      {aside.loading ? (
        <SkeletonList count={4} shape="row" label="Loading suggestions" />
      ) : (
        <>
          <StoryStrip stories={aside.stories} />
          <PeopleSuggestions people={aside.suggestions} onToggleFollow={aside.onToggleFollow} />
          <GroupActivityList groups={aside.groups} />
        </>
      )}
    </aside>
  );
}
