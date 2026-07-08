"use client";

import { GroupAbout } from "@/components/discussions/group-about";
import { GroupAside } from "@/components/discussions/group-aside";
import { GroupComposer } from "@/components/discussions/group-composer";
import { GroupHeader } from "@/components/discussions/group-header";
import { GroupThreads } from "@/components/discussions/group-threads";
import { JoinBanner } from "@/components/discussions/join-banner";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { TabBar } from "@/components/ui/tab-bar";
import { useGroupPage } from "@/hooks/discussions/use-group-page";
import "@/scss/components/discussions/group-page.scss";

export function GroupPage({ groupId }: { groupId: string }) {
  const page = useGroupPage(groupId);

  if (page.missing) {
    return <p className="group_page_missing">This group doesn't exist or isn't visible to you.</p>;
  }

  return (
    <main className="group_page">
      <div className="group_page_top">
        <div className="group_page_frame">
          <GroupHeader groupId={groupId} />
          <TabBar label="Group" tabs={page.tabs} selected={page.tab} onSelect={page.onTabChange} />
        </div>
      </div>
      <div className="group_page_frame group_page_body">
        <div className="group_page_main">
          {page.loading && <SkeletonList count={3} shape="card" label="Loading group" />}
          {page.showComposer && <GroupComposer groupId={groupId} />}
          {page.showJoinBanner && <JoinBanner groupId={groupId} />}
          {page.tab === "discussion" && (
            <>
              <div className="group_page_heading">
                <h2 className="group_page_title">Discussion</h2>
                <SegmentedControl
                  label="Sort posts"
                  segments={page.sorts}
                  selected={page.sort}
                  onSelect={page.onSortChange}
                />
              </div>
              <GroupThreads groupId={groupId} sort={page.sort} />
            </>
          )}
          {page.tab === "featured" && (
            <GroupThreads groupId={groupId} sort="trending" filter="pinned" emptyText={page.featuredEmpty} />
          )}
          {page.tab === "about" && <GroupAbout groupId={groupId} />}
        </div>
        <GroupAside groupId={groupId} />
      </div>
    </main>
  );
}
