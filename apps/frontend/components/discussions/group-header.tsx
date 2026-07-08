"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { MenuButton } from "@/components/ui/menu-button";
import { useGroupHeader } from "@/hooks/discussions/use-group-header";
import "@/scss/components/discussions/group-header.scss";

export function GroupHeader({ groupId }: { groupId: string }) {
  const header = useGroupHeader(groupId);
  const group = header.group;

  return (
    <header className="group_header" aria-busy={!group}>
      <div className="group_header_cover" data-cover={group?.cover}>
        {group && (
          <span className="group_header_cover_icon">
            <Icon name={group.coverIcon} size="hero" />
          </span>
        )}
        <Link className="group_header_back" href={header.backHref}>
          <Icon name="chevron-left" size="sm" />
          Discussions
        </Link>
      </div>
      {group && (
        <div className="group_header_identity">
          <Avatar initials={group.initials} tone={group.tone} size="cover" shape="square" />
          <div className="group_header_names">
            <h1 className="group_header_name">{group.name}</h1>
            <p className="group_header_meta">
              <Icon name="globe" size="xs" />
              {header.topic} · <strong className="group_header_count">{header.memberCount}</strong> members
            </p>
          </div>
          <div className="group_header_actions">
            <CompactButton
              size="md"
              tone={header.membershipActive ? "quiet" : "brand"}
              aria-pressed={header.membershipActive}
              disabled={header.busy}
              onClick={header.onToggleMembership}
            >
              <Icon name={header.membershipIcon} size="sm" />
              {header.membershipLabel}
            </CompactButton>
            <MenuButton label="More options" items={header.menuItems} />
          </div>
        </div>
      )}
    </header>
  );
}
