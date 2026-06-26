import { useRef, useState } from "react";
import type { MenuItem } from "@/components/ui/menu-button";
import { GROUP_REACTIONS } from "@/constants/discussions/discussions.constants";
import { SHARE_CONFIRM_MS } from "@/constants/wall/wall.constants";
import { useSetThreadReaction } from "@/hooks/discussions/use-set-thread-reaction";
import { useDismiss } from "@/hooks/dom/use-dismiss";
import { groupHref } from "@/lib/discussions/group-view";
import { reactionSummary } from "@/lib/discussions/reaction-summary";
import { copyLink } from "@/lib/dom/copy-link";
import { formatCount } from "@/lib/format/format-count";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { initialsOf } from "@/lib/people/initials-of";
import { toneFor } from "@/lib/people/tone-for";
import { handleHref } from "@/lib/profiles/handle-href";
import type { GroupReactionKind, GroupThread } from "@/types/discussions";

export function useThreadCard(thread: GroupThread, canReact: boolean, initiallyOpen: boolean) {
  const setReaction = useSetThreadReaction();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(initiallyOpen);
  const [copied, setCopied] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  useDismiss(pickerRef, () => setPickerOpen(false), pickerOpen);

  const current = GROUP_REACTIONS.find((reaction) => reaction.kind === thread.myReaction);
  const summary = reactionSummary(thread);
  const href = groupHref(thread.groupId);

  function pick(kind: GroupReactionKind) {
    setReaction.mutate({ threadId: thread.id, kind: thread.myReaction === kind ? null : kind });
    setPickerOpen(false);
  }

  async function share() {
    await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
    setCopied(true);
    setTimeout(() => setCopied(false), SHARE_CONFIRM_MS);
  }

  return {
    groupName: thread.groupName,
    groupInitials: initialsOf(thread.groupName),
    groupTone: toneFor(thread.communityId),
    groupHref: href,
    author: thread.author,
    authorHref: handleHref(thread.handle),
    timeAgo: formatTimeAgo(thread.createdAt),
    pinned: thread.pinned,
    title: thread.title,
    body: thread.body,
    topIcons: summary.topIcons,
    reactionText: summary.text,
    commentCountLabel: thread.commentCount === 1 ? "1 comment" : `${formatCount(thread.commentCount)} comments`,
    canReact,
    pickerRef,
    pickerOpen,
    reactions: GROUP_REACTIONS.map((reaction) => ({ ...reaction, selected: reaction.kind === thread.myReaction })),
    reactIcon: current?.icon ?? "heart",
    reactLabel: current?.label ?? "React",
    reacted: current !== undefined,
    commentsOpen,
    shareLabel: copied ? "Link copied" : "Share",
    menuItems: [
      { id: "copy", label: "Copy link", icon: "link", onSelect: () => void copyLink(href) },
    ] satisfies MenuItem[],
    onTogglePicker: () => setPickerOpen((open) => !open),
    onPick: pick,
    onToggleComments: () => setCommentsOpen((open) => !open),
    onOpenComments: () => setCommentsOpen(true),
    onShare: share,
  };
}
