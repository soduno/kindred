import type { ConnectionTab } from "@some/contracts";
import type { Person } from "@/types/people";

export type { ConnectionTab };

export interface Contact extends Person {
  handle: string;
  online: boolean;
  following: boolean;
  /** "Follows you", "3 mutual", "In Copenhagen Makers", "Requested 2 h ago". */
  meta: string;
}
