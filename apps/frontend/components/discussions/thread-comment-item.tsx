import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { PersonLink } from "@/components/ui/person-link";
import type { ThreadComment } from "@/types/discussions";
import "@/scss/components/discussions/thread-comment-item.scss";

interface ThreadCommentItemProps {
  comment: ThreadComment & { timeAgo: string; isAuthor: boolean; likeLabel: string; authorHref: string | null };
  canReact: boolean;
  onLike: () => void;
  onReply: () => void;
}

export function ThreadCommentItem({ comment, canReact, onLike, onReply }: ThreadCommentItemProps) {
  return (
    <div className="thread_comment_item" data-reply={comment.isReply}>
      <Avatar initials={comment.author.initials} tone={comment.author.tone} size="mini" />
      <div className="thread_comment_item_main">
        <div className="thread_comment_item_bubble">
          <p className="thread_comment_item_name">
            <PersonLink href={comment.authorHref}>{comment.author.name}</PersonLink>
            {comment.isAuthor && <span className="thread_comment_item_author">Author</span>}
          </p>
          <p className="thread_comment_item_text">{comment.text}</p>
          {comment.likes > 0 && (
            <span className="thread_comment_item_likes">
              <span className="thread_comment_item_heart">
                <Icon name="heart" size="xs" />
              </span>
              {comment.likes}
            </span>
          )}
        </div>
        <div className="thread_comment_item_actions">
          <span className="thread_comment_item_time">{comment.timeAgo}</span>
          <button
            type="button"
            className="thread_comment_item_action"
            aria-pressed={comment.liked}
            disabled={!canReact}
            onClick={onLike}
          >
            {comment.likeLabel}
          </button>
          <button type="button" className="thread_comment_item_action" disabled={!canReact} onClick={onReply}>
            Reply
          </button>
        </div>
      </div>
    </div>
  );
}
