import type { PublicProfileDto } from "@some/contracts";
import { toCurrentUser } from "@/lib/people/to-current-user";
import type { PublicProfile } from "@/types/profiles";

export function toPublicProfile(profile: PublicProfileDto): PublicProfile {
  return {
    ...toCurrentUser(profile),
    relationship: profile.relationship,
    followsYou: profile.followsYou,
    isPrivate: profile.isPrivate,
    locked: profile.locked,
  };
}
