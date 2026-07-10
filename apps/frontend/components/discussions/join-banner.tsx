"use client";

import { CompactButton } from "@/components/ui/compact-button";
import { Icon } from "@/components/ui/icon";
import { useGroupHeader } from "@/hooks/discussions/use-group-header";
import "@/scss/components/discussions/join-banner.scss";

export function JoinBanner({ groupId }: { groupId: string }) {
  const header = useGroupHeader(groupId);

  return (
    <div className="join_banner">
      <span className="join_banner_icon">
        <Icon name="user-plus" size="md" />
      </span>
      <div className="join_banner_text">
        <p className="join_banner_title">{header.bannerTitle}</p>
        <p className="join_banner_hint">{header.bannerHint}</p>
      </div>
      <CompactButton
        size="md"
        tone={header.membershipActive ? "quiet" : "brand"}
        disabled={header.busy}
        onClick={header.onToggleMembership}
      >
        {header.membershipLabel}
      </CompactButton>
    </div>
  );
}
