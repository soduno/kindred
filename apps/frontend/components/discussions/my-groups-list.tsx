"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { SkeletonList } from "@/components/ui/skeleton-list";
import { useMyGroups } from "@/hooks/discussions/use-my-groups";
import "@/scss/components/discussions/my-groups-list.scss";

export function MyGroupsList() {
  const list = useMyGroups();

  if (list.loading) {
    return <SkeletonList count={4} shape="row" label="Loading your groups" />;
  }

  if (list.empty) {
    return <p className="my_groups_list_empty">Groups you join show up here.</p>;
  }

  return (
    <ul className="my_groups_list">
      {list.groups.map((group) => (
        <li key={group.id} className="my_groups_list_row">
          <Avatar initials={group.initials} tone={group.tone} size="group" shape="square" />
          <div className="my_groups_list_text">
            <Link className="my_groups_list_name" href={group.href}>
              {group.name}
            </Link>
            <p className="my_groups_list_meta">{group.lastText}</p>
          </div>
          {group.hasNews && <span className="my_groups_list_news">{group.newPosts} new</span>}
          <Link className="my_groups_list_open" href={group.href}>
            Open
          </Link>
        </li>
      ))}
    </ul>
  );
}
