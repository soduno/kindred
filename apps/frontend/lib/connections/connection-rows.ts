import { handleHref } from "@/lib/profiles/handle-href";
import type { ConnectionTab, Contact } from "@/types/connections";

export type RowKind = "follow" | "request";

export interface ConnectionRow extends Contact {
  kind: RowKind;
  followLabel: string;
  href: string;
}

/** What a tab's rows need to render: requests get Accept / Decline, the rest a follow toggle. */
export function connectionRows(people: Contact[], tab: ConnectionTab): ConnectionRow[] {
  return people.map((person) => ({
    ...person,
    kind: tab === "requests" ? "request" : "follow",
    followLabel: person.following ? "Following" : "Follow",
    href: handleHref(person.handle),
  }));
}
