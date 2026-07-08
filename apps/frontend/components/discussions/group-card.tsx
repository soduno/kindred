import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import type { GroupView } from "@/lib/discussions/group-view";
import "@/scss/components/discussions/group-card.scss";

interface GroupCardProps {
  group: GroupView;
  onToggleMembership: (group: GroupView) => void;
}

export function GroupCard({ group, onToggleMembership }: GroupCardProps) {
  return (
    <article className="group_card">
      <Link className="group_card_cover" href={group.href} data-cover={group.cover} tabIndex={-1} aria-hidden="true">
        <span className="group_card_cover_icon">
          <Icon name={group.coverIcon} size="hero" />
        </span>
        <span className="group_card_avatar">
          <Avatar initials={group.initials} tone={group.tone} size="group" shape="square" />
        </span>
      </Link>
      <div className="group_card_body">
        <Link className="group_card_name" href={group.href}>
          {group.name}
        </Link>
        <p className="group_card_meta">{group.meta}</p>
        <p className="group_card_about">{group.about}</p>
        <CompactButton
          size="md"
          tone={group.membership.active ? "quiet" : "brand"}
          aria-pressed={group.membership.active}
          onClick={() => onToggleMembership(group)}
        >
          {group.membership.active && <Icon name="check" size="sm" />}
          {group.membership.label}
        </CompactButton>
      </div>
    </article>
  );
}
