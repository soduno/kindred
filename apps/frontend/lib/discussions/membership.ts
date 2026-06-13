import type { Group } from "@/types/discussions";

export interface Membership {
  label: string;
  shortLabel: string;
  active: boolean;
}

/** What the join button says for the viewer, and whether it shows as already done. */
export function membership(group: Group): Membership {
  if (group.joined) return { label: "Joined", shortLabel: "Joined", active: true };
  return { label: "Join group", shortLabel: "Join", active: false };
}
