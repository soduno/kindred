import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import type { GroupView } from "@/lib/discussions/group-view";
import "@/scss/components/discussions/joined-group-chips.scss";

export function JoinedGroupChips({ groups }: { groups: GroupView[] }) {
  return (
    <nav className="joined_group_chips" aria-label="Your groups">
      {groups.map((group) => (
        <Link key={group.id} className="joined_group_chips_chip" href={group.href}>
          <Avatar initials={group.initials} tone={group.tone} size="xs" shape="square" />
          <span className="joined_group_chips_name">{group.shortName}</span>
          {group.hasNews && <span className="joined_group_chips_dot" role="img" aria-label="New posts" />}
        </Link>
      ))}
    </nav>
  );
}
