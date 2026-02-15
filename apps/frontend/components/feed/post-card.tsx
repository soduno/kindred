"use client";

import Link from "next/link";
import { ReactionBar } from "@/components/feed/reaction-bar";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { MenuButton } from "@/components/ui/menu-button";
import { PersonLink } from "@/components/ui/person-link";
import { usePostCard } from "@/hooks/feed/use-post-card";
import type { FeedPost } from "@/types/feed";
import "@/scss/components/feed/post-card.scss";

export function PostCard({ post }: { post: FeedPost }) {
  const card = usePostCard(post);

  return (
    <article className="post_card">
      <header className="post_card_head">
        <Avatar initials={card.author.initials} tone={card.author.tone} size="lg" />
        <div className="post_card_byline">
          <p className="post_card_name">
            <PersonLink href={card.authorHref}>{card.author.name}</PersonLink>
          </p>
          <p className="post_card_meta">{card.meta}</p>
        </div>
        <MenuButton label="More options" items={card.menuItems} />
      </header>
      <p className="post_card_body">{card.body}</p>
      <footer className="post_card_actions">
        <ReactionBar row={card.reactions} onReact={card.onReact} />
        <Link className="post_card_comments" href={card.postHref}>
          <Icon name="chat" size="sm" />
          {card.commentCount}
          <span className="post_card_comments_label">comments</span>
        </Link>
      </footer>
    </article>
  );
}
