import type { FeedTab, ReactionCounts, ReactionKind } from "@some/contracts";
import type { Person } from "@/types/people";

export type { FeedTab, ReactionKind };

export interface FeedPost {
  id: string;
  author: Person;
  handle: string;
  createdAt: string;
  body: string;
  reactions: ReactionCounts;
  myReaction: ReactionKind | null;
  commentCount: number;
}

export interface StoryPreview {
  id: string;
  name: string;
  initials: string;
  tone: Person["tone"];
  unseen: boolean;
}

export interface Suggestion {
  id: string;
  name: string;
  initials: string;
  tone: Person["tone"];
  handle: string;
  mutualCount: number;
  following: boolean;
}

export interface GroupActivity {
  id: string;
  name: string;
  initials: string;
  activity: string;
}
