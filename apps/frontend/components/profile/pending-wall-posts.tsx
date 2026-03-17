import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { PersonLink } from "@/components/ui/person-link";
import type { PendingWallPost } from "@/types/wall";
import "@/scss/components/profile/pending-wall-posts.scss";

interface PendingWallPostsProps {
  posts: (PendingWallPost & { timeAgo: string; authorHref: string | null })[];
  onApprove: (pendingId: string) => void;
  onDecline: (pendingId: string) => void;
}

export function PendingWallPosts({ posts, onApprove, onDecline }: PendingWallPostsProps) {
  return (
    <section className="pending_wall_posts" aria-labelledby="pending-wall-posts-title">
      <div className="pending_wall_posts_head">
        <h2 id="pending-wall-posts-title" className="pending_wall_posts_title">
          Waiting for your approval
        </h2>
        <span className="pending_wall_posts_count">{posts.length}</span>
      </div>
      {posts.map((post) => (
        <article key={post.id} className="pending_wall_posts_item">
          <Avatar initials={post.author.initials} tone={post.author.tone} size="sm" />
          <div className="pending_wall_posts_text">
            <p className="pending_wall_posts_line">
              <strong>
                <PersonLink href={post.authorHref}>{post.author.name}</PersonLink>
              </strong>{" "}
              <span className="pending_wall_posts_meta">wants to post on your wall · {post.timeAgo}</span>
            </p>
            <p className="pending_wall_posts_body">{post.body}</p>
          </div>
          <div className="pending_wall_posts_actions">
            <CompactButton tone="brand" onClick={() => onApprove(post.id)}>
              Approve
            </CompactButton>
            <CompactButton onClick={() => onDecline(post.id)}>Decline</CompactButton>
          </div>
        </article>
      ))}
    </section>
  );
}
