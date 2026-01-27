import type { ProfileDto } from "@some/contracts";
import { toPerson } from "@/lib/people/to-person";
import type { CurrentUser } from "@/types/people";

export function toCurrentUser(profile: ProfileDto): CurrentUser {
  return {
    ...toPerson(profile),
    handle: profile.handle,
    city: profile.location ?? "",
    bio: profile.bio ?? "",
    stats: { posts: profile.postCount, followers: profile.followerCount, following: profile.followingCount },
  };
}
