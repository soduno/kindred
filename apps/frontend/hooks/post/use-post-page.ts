import { type ChangeEvent, type FormEvent, useState } from "react";
import { usePostMenu } from "@/hooks/feed/use-post-menu";
import { useSetReaction } from "@/hooks/feed/use-set-reaction";
import { useAddReply } from "@/hooks/post/use-add-reply";
import { useFollowAuthor } from "@/hooks/post/use-follow-author";
import { usePost } from "@/hooks/post/use-post";
import { useWatchPosts } from "@/hooks/realtime/use-watch-posts";
import { useMe } from "@/hooks/shell/use-me";
import { reactionRow } from "@/lib/feed/reaction-row";
import { formatCount } from "@/lib/format/format-count";
import { formatTimeAgo } from "@/lib/format/format-time-ago";
import { handleHref } from "@/lib/profiles/handle-href";
import type { ReactionKind } from "@/types/feed";

export function usePostPage(postId: string) {
  const detail = usePost(postId);
  const setReaction = useSetReaction();
  const addReply = useAddReply(postId);
  const followAuthor = useFollowAuthor(postId);
  const me = useMe().data;
  const [draft, setDraft] = useState("");
  const menuItems = usePostMenu(postId);
  useWatchPosts([postId]);

  const data = detail.data;
  const post = data?.post;
  const body = draft.trim();
  const authorFollowed = data?.followingAuthor ?? false;
  const reactionTotal = post ? Object.values(post.reactions).reduce((sum, count) => sum + (count ?? 0), 0) : 0;

  function react(kind: ReactionKind) {
    if (post) setReaction.mutate({ post, kind: post.myReaction === kind ? null : kind });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body) return;
    addReply.mutate(body, { onSuccess: () => setDraft("") });
  }

  return {
    loading: detail.isPending,
    missing: detail.isError,
    post,
    authorHref: post ? handleHref(post.handle) : null,
    meta: post ? `@${post.handle} · ${formatTimeAgo(post.createdAt)} ago` : "",
    isOwnPost: post !== undefined && post.handle === me?.handle,
    followLabel: authorFollowed ? "Following" : "Follow",
    authorFollowed,
    reactions: reactionRow(post?.reactions ?? {}, post?.myReaction ?? null),
    stats: [
      { label: "replies", value: formatCount(data?.replyCount ?? 0) },
      { label: "reposts", value: formatCount(data?.repostCount ?? 0) },
      { label: "reactions", value: formatCount(reactionTotal) },
    ],
    menuItems,
    replies: (data?.replies ?? []).map((reply) => ({
      ...reply,
      timeAgo: formatTimeAgo(reply.createdAt),
      authorHref: handleHref(reply.handle),
    })),
    noReplies: detail.isSuccess && data?.replies.length === 0,
    initials: me?.initials ?? "",
    draft,
    replyPlaceholder: post ? `Reply to ${post.author.name.split(" ")[0]}…` : "Write a reply…",
    replyDisabled: body === "" || addReply.isPending,
    replyLabel: addReply.isPending ? "Replying…" : "Reply",
    onReact: react,
    onToggleFollow: () => {
      if (post) followAuthor.mutate({ authorId: post.author.id, following: !authorFollowed });
    },
    onDraftChange: (event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value),
    onSubmit: submit,
  };
}
