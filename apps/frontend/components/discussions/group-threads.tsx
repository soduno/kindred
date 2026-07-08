"use client";

import { ThreadCard } from "@/components/discussions/thread-card";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { type ThreadFilter, useGroupThreads } from "@/hooks/discussions/use-group-threads";
import type { ThreadSort } from "@/types/discussions";
import "@/scss/components/discussions/group-threads.scss";

interface GroupThreadsProps {
  groupId: string;
  sort: ThreadSort;
  filter?: ThreadFilter;
  emptyText?: string;
}

export function GroupThreads({
  groupId,
  sort,
  filter = "all",
  emptyText = "No posts yet. Start the first discussion.",
}: GroupThreadsProps) {
  const list = useGroupThreads(groupId, sort, filter);

  if (list.loading) {
    return <SkeletonList count={3} shape="card" label="Loading posts" />;
  }

  if (list.empty) {
    return <p className="group_threads_empty">{emptyText}</p>;
  }

  return (
    <div className="group_threads">
      {list.threads.map((thread) => (
        <ThreadCard
          key={thread.id}
          thread={thread}
          canReact={list.canReact}
          initiallyOpen={thread.id === list.openThreadId}
        />
      ))}
    </div>
  );
}
