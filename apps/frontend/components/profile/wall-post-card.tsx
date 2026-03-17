import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { PersonLink } from "@/components/ui/person-link";
import type { WallPost } from "@/types/wall";
import "@/scss/components/profile/wall-post-card.scss";

interface WallPostCardProps {
  post: WallPost & { timeAgo: string; verb: string; reactionLabels: string[]; authorHref: string | null };
  /** Only on your own wall, where guests' posts can be removed. */
  onRemove?: (postId: string) => void;
}

export function WallPostCard({ post, onRemove }: WallPostCardProps) {
  return (
    <article className="wall_post_card">
      <header className="wall_post_card_head">
        <Avatar initials={post.author.initials} tone={post.author.tone} size="sm" />
        <div className="wall_post_card_byline">
          <p className="wall_post_card_line">
            <strong>
              <PersonLink href={post.authorHref}>{post.author.name}</PersonLink>
            </strong>{" "}
            <span className="wall_post_card_verb">{post.verb}</span>
          </p>
          <p className="wall_post_card_time">{post.timeAgo}</p>
        </div>
        {post.isGuest && onRemove && (
          <CompactButton aria-label="Remove from my wall" onClick={() => onRemove(post.id)}>
            Remove
          </CompactButton>
        )}
      </header>
      <p className="wall_post_card_body">{post.body}</p>
      {post.reactionLabels.length > 0 && (
        <ul className="wall_post_card_reactions">
          {post.reactionLabels.map((label) => (
            <li key={label} className="wall_post_card_reaction">
              {label}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
