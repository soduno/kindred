import type { IconName } from "@/components/ui/icon.constants";
import type { GroupCategory, GroupCover, GroupReactionKind, GroupTab, HubTab, ThreadSort } from "@/types/discussions";

export const DISCUSSIONS_PATH = "/discussions";

export const HUB_TABS: { id: HubTab; label: string }[] = [
  { id: "feed", label: "Your feed" },
  { id: "discover", label: "Discover groups" },
  { id: "mine", label: "Your groups" },
];

export const GROUP_CATEGORIES: { id: GroupCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "dev", label: "Tech" },
  { id: "design", label: "Design" },
  { id: "music", label: "Music" },
  { id: "photography", label: "Photo" },
  { id: "local", label: "Local" },
];

/** Each topic's cover and icon on group cards and headers. */
export const GROUP_LOOK: Record<GroupCategory, { cover: GroupCover; icon: IconName }> = {
  dev: { cover: "night", icon: "code" },
  design: { cover: "plum", icon: "palette" },
  music: { cover: "ember", icon: "music" },
  photography: { cover: "dusk", icon: "camera" },
  local: { cover: "ember", icon: "map-pin" },
};

export const GROUP_TABS: { id: GroupTab; label: string }[] = [
  { id: "discussion", label: "Discussion" },
  { id: "featured", label: "Featured" },
  { id: "about", label: "About" },
];

export const FEATURED_EMPTY = "Discussions pinned in the group show up here.";

export const THREAD_SORTS: { id: ThreadSort; label: string }[] = [
  { id: "trending", label: "Top" },
  { id: "new", label: "New" },
];

export const GROUP_REACTIONS: { kind: GroupReactionKind; label: string; icon: IconName }[] = [
  { kind: "love", label: "Love", icon: "heart" },
  { kind: "dislike", label: "Dislike", icon: "thumbs-down" },
  { kind: "haha", label: "Haha", icon: "smile" },
  { kind: "fire", label: "Fire", icon: "flame" },
  { kind: "wow", label: "Wow", icon: "wow" },
  { kind: "sad", label: "Sad", icon: "sad" },
];

export const COMPOSER_TEMPLATES = {
  poll: "Poll: option A or option B?",
  event: "Event: what · when · where",
  mention: "@",
} as const;

/** A discussion needs a title of 5 to 140 characters (CreateDiscussionBody). */
export const DISCUSSION_TITLE_MIN = 5;
export const DISCUSSION_TITLE_MAX = 140;
export const GROUP_NAME_MAX = 60;
export const GROUP_ABOUT_MAX = 200;

export const VISIBLE_COMMENTS = 2;
export const TOP_REACTION_COUNT = 3;
export const SUGGESTED_GROUP_COUNT = 3;
export const COMMENT_MAX = 2000;
