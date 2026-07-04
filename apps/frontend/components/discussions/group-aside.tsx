"use client";

import { Icon } from "@/components/ui/icon";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useGroupAside } from "@/hooks/discussions/use-group-aside";
import "@/scss/components/discussions/group-aside.scss";

export function GroupAside({ groupId }: { groupId: string }) {
  const aside = useGroupAside(groupId);

  if (aside.loading) {
    return (
      <aside className="group_aside">
        <SkeletonList count={4} shape="row" label="Loading group details" />
      </aside>
    );
  }

  return (
    <aside className="group_aside" aria-label="About the group">
      <section className="group_aside_panel">
        <h2 className="group_aside_title">About</h2>
        <p className="group_aside_description">{aside.description}</p>
        {aside.facts.map((fact) => (
          <div key={fact.title} className="group_aside_fact">
            <span className="group_aside_fact_icon">
              <Icon name={fact.icon} size="sm" />
            </span>
            <div>
              <p className="group_aside_fact_title">{fact.title}</p>
              <p className="group_aside_fact_text">{fact.text}</p>
            </div>
          </div>
        ))}
      </section>
    </aside>
  );
}
