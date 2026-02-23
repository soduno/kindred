import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { GroupActivity } from "@/types/feed";
import "@/scss/components/feed/group-activity-list.scss";

export function GroupActivityList({ groups }: { groups: (GroupActivity & { href: string })[] }) {
  return (
    <section className="group_activity_list" aria-labelledby="group-activity-title">
      <h2 id="group-activity-title" className="group_activity_list_title">
        Active in your groups
      </h2>
      <ul className="group_activity_list_items">
        {groups.map((group) => (
          <li key={group.id}>
            <Link className="group_activity_list_row" href={group.href}>
              <Avatar initials={group.initials} size="sm" shape="square" tone="field" />
              <span className="group_activity_list_text">
                <span className="group_activity_list_name">{group.name}</span>
                <span className="group_activity_list_meta">{group.activity}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
