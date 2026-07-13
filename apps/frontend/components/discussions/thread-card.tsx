"use client";

import Link from "next/link";
import { ReactionPicker } from "@/components/discussions/reaction-picker";
import { ThreadComments } from "@/components/discussions/thread-comments";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { MenuButton } from "@/components/ui/menu-button";
import { PersonLink } from "@/components/ui/person-link";
import { useThreadCard } from "@/hooks/discussions/use-thread-card";
import type { GroupThread } from "@/types/discussions";
import "@/scss/components/discussions/thread-card.scss";

interface ThreadCardProps {
  thread: GroupThread;
  canReact: boolean;
  initiallyOpen?: boolean;
}

export function ThreadCard({ thread, canReact, initiallyOpen = false }: ThreadCardProps) {
  const card = useThreadCard(thread, canReact, initiallyOpen);

  return (
    <article className="thread_card">
      <header className="thread_card_head">
        <span className="thread_card_avatars">
          <Avatar initials={card.groupInitials} tone={card.groupTone} shape="square" />
          <span className="thread_card_author">
            <Avatar initials={card.author.initials} tone={card.author.tone} size="tiny" />
          </span>
        </span>
        <div className="thread_card_byline">
          <Link className="thread_card_group" href={card.groupHref}>
            {card.groupName}
          </Link>
          <p className="thread_card_meta">
            <PersonLink href={card.authorHref}>{card.author.name}</PersonLink>
            {` · ${card.timeAgo}`}
          </p>
        </div>
        {card.pinned && <span className="thread_card_pinned">Pinned</span>}
        <MenuButton label="More options" items={card.menuItems} />
      </header>
      <div className="thread_card_content">
        {card.title && <h3 className="thread_card_title">{card.title}</h3>}
        <p className="thread_card_body">{card.body}</p>
      </div>
      <div className="thread_card_stats">
        <span className="thread_card_reactions">
          {card.topIcons.map((icon) => (
            <span key={icon} className="thread_card_reaction_icon">
              <Icon name={icon} size="xs" />
            </span>
          ))}
          <span className="thread_card_reaction_text">{card.reactionText}</span>
        </span>
        <button type="button" className="thread_card_stat_button" onClick={card.onToggleComments}>
          {card.commentCountLabel}
        </button>
      </div>
      <div className="thread_card_actions">
        <div className="thread_card_react" ref={card.pickerRef}>
          {card.pickerOpen && <ReactionPicker reactions={card.reactions} onPick={card.onPick} />}
          <button
            type="button"
            className="thread_card_action"
            data-active={card.reacted}
            aria-expanded={card.pickerOpen}
            disabled={!card.canReact}
            onClick={card.onTogglePicker}
          >
            <Icon name={card.reactIcon} size="sm" />
            {card.reactLabel}
          </button>
        </div>
        <button type="button" className="thread_card_action" onClick={card.onOpenComments}>
          <Icon name="chat" size="sm" />
          Comment
        </button>
        <button type="button" className="thread_card_action" onClick={card.onShare}>
          <Icon name="share" size="sm" />
          {card.shareLabel}
        </button>
      </div>
      {card.commentsOpen && <ThreadComments thread={thread} canComment={card.canReact} />}
    </article>
  );
}
