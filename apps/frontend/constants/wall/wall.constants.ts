import type { ProfileTab, WallAudience, WallSettings } from "@/types/wall";

export const PROFILE_TABS: { id: ProfileTab; label: string }[] = [
  { id: "wall", label: "Wall" },
  { id: "posts", label: "My posts" },
];

export const PROFILE_TAB_EMPTY: Record<ProfileTab, string> = {
  wall: "Nothing on your wall yet.",
  posts: "You haven't posted anything yet.",
};

export const WALL_AUDIENCE_OPTIONS: { id: WallAudience; label: string; hint: string }[] = [
  { id: "everyone", label: "Everyone", hint: "Anyone with an account" },
  { id: "followers", label: "My followers", hint: "People who follow you" },
  { id: "friends", label: "Friends", hint: "People you follow who follow you back" },
  { id: "me", label: "Only me", hint: "Your wall shows only your own posts" },
];

export const WALL_AUDIENCE_SENTENCE: Record<WallAudience, string> = {
  everyone: "everyone can post on this wall",
  followers: "followers can post on this wall",
  friends: "friends can post on this wall",
  me: "only you can post here",
};

export const WALL_SWITCHES: { key: Exclude<keyof WallSettings, "audience">; label: string; hint: string }[] = [
  { key: "reviewFirst", label: "Review posts first", hint: "Others' posts wait for your approval" },
  { key: "showReposts", label: "Show my reposts on my wall", hint: "Posts you share from others" },
  { key: "showTagged", label: "Show posts I'm tagged in", hint: "Without asking you first" },
];

export const SHARE_CONFIRM_MS = 2000;
