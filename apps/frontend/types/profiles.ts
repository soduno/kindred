import type { Relationship } from "@some/contracts";
import type { CurrentUser } from "@/types/people";

export interface PublicProfile extends CurrentUser {
  relationship: Relationship;
  followsYou: boolean;
  isPrivate: boolean;
  /** Private and not followed: posts stay hidden. */
  locked: boolean;
}
