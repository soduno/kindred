import { type ChangeEvent, type FormEvent, useState } from "react";
import { VISIBLE_COMMENTS } from "@/constants/discussions/discussions.constants";
import { useAddComment } from "@/hooks/discussions/use-add-comment";
import { useSetCommentLiked } from "@/hooks/discussions/use-set-comment-liked";
import { useThreadReplies } from "@/hooks/discussions/use-thread-replies";
import { useMe } from "@/hooks/shell/use-me";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { handleHref } from "@/lib/profiles/handle-href";
import type { GroupThread, ThreadComment } from "@/types/discussions";

export function useThreadComments(thread: GroupThread) {
  const replies = useThreadReplies(thread.id);
  const addComment = useAddComment();
  const setLiked = useSetCommentLiked();
  const me = useMe().data;
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const all = replies.data ?? [];
  const visible = showAll ? all : all.slice(0, VISIBLE_COMMENTS);
  const hiddenCount = all.length - visible.length;
  const text = draft.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text) return;
    addComment.mutate({ threadId: thread.id, text: replyTo ? `@${replyTo} ${text}` : text });
    setDraft("");
    setReplyTo(null);
    setShowAll(true);
  }

  function like(comment: ThreadComment) {
    setLiked.mutate({ threadId: thread.id, commentId: comment.id, liked: !comment.liked });
  }

  return {
    loading: replies.isPending,
    comments: visible.map((comment) => ({
      ...comment,
      timeAgo: formatTimeAgo(comment.createdAt),
      isAuthor: comment.author.id === thread.author.id,
      authorHref: handleHref(comment.handle),
      likeLabel: comment.liked ? "Loved" : "Love",
    })),
    hiddenCount,
    moreLabel: hiddenCount === 1 ? "View 1 more comment" : `View ${hiddenCount} more comments`,
    initials: me?.initials ?? "",
    tone: me?.tone,
    draft,
    placeholder: replyTo ? `Reply to ${replyTo}…` : "Write a comment…",
    sendDisabled: text === "" || addComment.isPending,
    onShowAll: () => setShowAll(true),
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onSubmit: submit,
    onLike: like,
    onReply: (comment: ThreadComment) => setReplyTo(comment.handle),
  };
}
