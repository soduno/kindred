import { Avatar } from "@/components/ui/avatar";
import { PersonLink } from "@/components/ui/person-link";
import type { PostReply } from "@/types/post";
import "@/scss/components/post/post-reply-item.scss";

export function PostReplyItem({ reply }: { reply: PostReply & { timeAgo: string; authorHref: string | null } }) {
  return (
    <article className="post_reply_item" data-reply={reply.isReply}>
      <Avatar initials={reply.author.initials} tone={reply.author.tone} size="xs" />
      <div className="post_reply_item_main">
        <p className="post_reply_item_line">
          <strong>
            <PersonLink href={reply.authorHref}>{reply.author.name}</PersonLink>
          </strong>{" "}
          <span className="post_reply_item_time">· {reply.timeAgo}</span>
        </p>
        <p className="post_reply_item_body">{reply.body}</p>
        <p className="post_reply_item_reaction">{reply.reactionLabel}</p>
      </div>
    </article>
  );
}
