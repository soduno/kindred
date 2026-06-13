import type { DiscussionTopic, ReactionKind } from "@some/contracts";
import type { IconName } from "@/components/ui/icon.constants";
import type { AvatarTone, Person } from "@/types/people";

export type GroupReactionKind = ReactionKind;

export type GroupCategory = DiscussionTopic;

export type GroupCover = "ember" | "plum" | "dusk" | "night";

export type HubTab = "feed" | "discover" | "mine";

export type GroupTab = "discussion" | "featured" | "about";

/** Top is the server's trending order: pinned first, then votes and replies. */
export type ThreadSort = "trending" | "new";

export interface Group {
  /** The slug: group pages are addressed by it. */
  id: string;
  communityId: string;
  name: string;
  shortName: string;
  initials: string;
  tone: AvatarTone;
  cover: GroupCover;
  coverIcon: IconName;
  category: GroupCategory;
  memberCount: number;
  about: string;
  newPosts: number;
  joined: boolean;
}

export interface ThreadComment {
  id: string;
  author: Person;
  handle: string;
  text: string;
  createdAt: string;
  likes: number;
  liked: boolean;
  isReply: boolean;
}

export interface GroupThread {
  id: string;
  /** The group's slug. */
  groupId: string;
  communityId: string;
  groupName: string;
  author: Person;
  handle: string;
  pinned: boolean;
  createdAt: string;
  title: string;
  body: string;
  reactionTotal: number;
  myReaction: GroupReactionKind | null;
  commentCount: number;
}

export interface NewGroup {
  name: string;
  about: string;
  category: GroupCategory;
}
