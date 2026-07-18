"use client";

import { ThreadCommentItem } from "@/components/discussions/thread-comment-item";
import { Avatar } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { InlineField } from "@/components/ui/inline-field";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { COMMENT_MAX } from "@/constants/discussions/discussions.constants";
import { useThreadComments } from "@/hooks/discussions/use-thread-comments";
import type { GroupThread } from "@/types/discussions";
import "@/scss/components/discussions/thread-comments.scss";

export function ThreadComments({ thread, canComment }: { thread: GroupThread; canComment: boolean }) {
  const comments = useThreadComments(thread);

  return (
    <div className="thread_comments">
      {comments.loading && <SkeletonList count={2} shape="row" label="Loading comments" />}
      {comments.hiddenCount > 0 && (
        <button type="button" className="thread_comments_more" onClick={comments.onShowAll}>
          {comments.moreLabel}
        </button>
      )}
      {comments.comments.map((comment) => (
        <ThreadCommentItem
          key={comment.id}
          comment={comment}
          canReact={canComment}
          onLike={() => comments.onLike(comment)}
          onReply={() => comments.onReply(comment)}
        />
      ))}
      {canComment ? (
        <form className="thread_comments_form" onSubmit={comments.onSubmit}>
          <Avatar initials={comments.initials} tone={comments.tone} size="mini" />
          <InlineField
            label="Write a comment"
            size="sm"
            maxLength={COMMENT_MAX}
            placeholder={comments.placeholder}
            value={comments.draft}
            onChange={comments.onDraftChange}
          />
          <IconButton
            type="submit"
            icon="send"
            aria-label="Post comment"
            tone="brand"
            size="sm"
            disabled={comments.sendDisabled}
          />
        </form>
      ) : (
        <p className="thread_comments_locked">Join the group to react and comment.</p>
      )}
    </div>
  );
}
