import { useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { GROUP_REACTIONS } from "@/constants/discussions/discussions.constants";
import { TOAST_MS } from "@/constants/stories/stories.constants";
import { useMarkStoryViewed } from "@/hooks/stories/use-mark-story-viewed";
import { useSendStoryResponse } from "@/hooks/stories/use-send-story-response";
import { useStories } from "@/hooks/stories/use-stories";
import { useVoteInPoll } from "@/hooks/stories/use-vote-in-poll";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { handleHref } from "@/lib/profiles/handle-href";
import { pollResults } from "@/lib/stories/poll-results";
import type { GroupReactionKind } from "@/types/discussions";
import type { StoryUser } from "@/types/stories";

interface Position {
  user: number;
  frame: number;
}

const YES_OPTION = 0;

function sideCard(user: StoryUser | undefined) {
  const first = user?.frames[0];
  if (!user || !first) return null;
  return {
    id: user.id,
    name: user.firstName,
    initials: user.initials,
    tone: user.tone,
    background: first.background,
    timeAgo: formatTimeAgo(first.createdAt),
    seen: user.frames.every((frame) => frame.seen),
  };
}

export function useStoryViewer(initialUserId: string | null) {
  const router = useRouter();
  const stories = useStories();
  const vote = useVoteInPoll();
  const respond = useSendStoryResponse();
  const [position, setPosition] = useState<Position | null>(null);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const users = stories.data ?? [];
  const startUser = Math.max(
    0,
    users.findIndex((user) => user.id === initialUserId),
  );
  const current = position ?? { user: startUser, frame: 0 };
  const user = users[current.user];
  const frame = user?.frames[current.frame];
  useMarkStoryViewed(frame?.id ?? null);

  function go(next: Position) {
    setPosition(next);
    setDraft("");
  }

  function next() {
    if (!user) return;
    if (current.frame < user.frames.length - 1) return go({ user: current.user, frame: current.frame + 1 });
    if (current.user < users.length - 1) return go({ user: current.user + 1, frame: 0 });
    router.push("/");
  }

  function previous() {
    if (current.frame > 0) return go({ user: current.user, frame: current.frame - 1 });
    const previousUser = users[current.user - 1];
    if (previousUser) go({ user: current.user - 1, frame: previousUser.frames.length - 1 });
  }

  function react(kind: GroupReactionKind, label: string) {
    if (!frame || !user) return;
    respond.mutate({ storyId: frame.id, kind });
    setToast(`${label} sent to ${user.firstName}`);
  }

  function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !user || !frame) return;
    respond.mutate({ storyId: frame.id, text });
    setToast(`Reply sent to ${user.firstName}`);
    setDraft("");
  }

  return {
    loading: stories.isPending,
    empty: stories.isSuccess && users.length === 0,
    user,
    userHref: user ? handleHref(user.handle) : null,
    frame,
    timeAgo: frame ? formatTimeAgo(frame.createdAt) : "",
    label: user && frame ? `${user.firstName}'s story ${current.frame + 1} of ${user.frames.length}` : "Story",
    bars: (user?.frames ?? []).map((item, index) => ({
      id: item.id,
      state: index < current.frame ? "done" : index === current.frame ? "current" : "upcoming",
    })),
    pollOptions: frame ? pollResults(frame) : [],
    paused,
    pauseLabel: paused ? "Play" : "Pause",
    pauseIcon: paused ? ("play" as const) : ("pause" as const),
    previousUser: sideCard(users[current.user - 1]),
    nextUser: sideCard(users[current.user + 1]),
    reactions: GROUP_REACTIONS,
    toast,
    draft,
    replyLabel: user ? `Reply to ${user.firstName}` : "Reply",
    replyPlaceholder: user ? `Reply to ${user.firstName}…` : "Reply…",
    onNext: next,
    onPrevious: previous,
    onOpenUser: (userId: string) => go({ user: users.findIndex((item) => item.id === userId), frame: 0 }),
    onTogglePause: () => setPaused((value) => !value),
    onReact: react,
    onVote: (option: number) => {
      if (frame && frame.myVote === null) vote.mutate({ storyId: frame.id, yes: option === YES_OPTION });
    },
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onSubmitReply: submitReply,
  };
}
