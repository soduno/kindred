"use client";

import { Icon } from "@/components/ui/icon";
import { useGroupAside } from "@/hooks/discussions/use-group-aside";
import "@/scss/components/discussions/group-about.scss";

/** The About tab: the group's description and facts in the main column. */
export function GroupAbout({ groupId }: { groupId: string }) {
  const about = useGroupAside(groupId);

  return (
    <section className="group_about" aria-label="About the group">
      <p className="group_about_text">{about.description}</p>
      {about.facts.map((fact) => (
        <div key={fact.title} className="group_about_fact">
          <Icon name={fact.icon} size="sm" />
          <div>
            <p className="group_about_heading">{fact.title}</p>
            <p className="group_about_hint">{fact.text}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
