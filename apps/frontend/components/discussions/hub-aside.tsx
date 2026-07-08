"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { CompactButton } from "@/components/ui/compact-button";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { TextButton } from "@/components/ui/text-button";
import { useHubAside } from "@/hooks/discussions/use-hub-aside";
import "@/scss/components/discussions/hub-aside.scss";

export function HubAside({ onShowMine }: { onShowMine: () => void }) {
  const aside = useHubAside();

  return (
    <aside className="hub_aside" aria-label="Groups">
      {aside.loading ? (
        <SkeletonList count={5} shape="row" label="Loading groups" />
      ) : (
        <>
          <section className="hub_aside_panel" aria-labelledby="hub-aside-mine">
            <div className="hub_aside_head">
              <h2 id="hub-aside-mine" className="hub_aside_title">
                Your groups
              </h2>
              <TextButton onClick={onShowMine}>See all</TextButton>
            </div>
            {aside.mine.map((group) => (
              <Link key={group.id} className="hub_aside_group" href={group.href}>
                <Avatar initials={group.initials} tone={group.tone} size="sm" shape="square" />
                <span className="hub_aside_text">
                  <span className="hub_aside_name">{group.name}</span>
                  <span className="hub_aside_meta">{group.lastText}</span>
                </span>
                {group.hasNews && <span className="hub_aside_count">{group.newPosts}</span>}
              </Link>
            ))}
          </section>
          <section className="hub_aside_panel" aria-labelledby="hub-aside-suggested">
            <h2 id="hub-aside-suggested" className="hub_aside_title">
              Suggested for you
            </h2>
            {aside.suggested.map((group) => (
              <div key={group.id} className="hub_aside_suggestion">
                <Avatar initials={group.initials} tone={group.tone} size="sm" shape="square" />
                <span className="hub_aside_text">
                  <Link className="hub_aside_name" href={group.href}>
                    {group.name}
                  </Link>
                  <span className="hub_aside_meta">{group.membersLabel}</span>
                </span>
                <CompactButton
                  tone={group.membership.active ? "quiet" : "brand"}
                  aria-pressed={group.membership.active}
                  onClick={() => aside.onToggleMembership(group)}
                >
                  {group.membership.shortLabel}
                </CompactButton>
              </div>
            ))}
          </section>
        </>
      )}
    </aside>
  );
}
