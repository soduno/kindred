import type { WallAudience, WallSettings } from "@some/contracts";
import type { ReactionKind } from "@/types/feed";
import type { Person } from "@/types/people";

export type { WallAudience, WallSettings };

export type ProfileTab = "wall" | "posts";

export interface WallPost {
  id: string;
  author: Person;
  handle: string;
  /** Written by someone else on the owner's wall. */
  isGuest: boolean;
  createdAt: string;
  body: string;
  reactions: { kind: ReactionKind; count: number }[];
}

export type PendingWallPost = Omit<WallPost, "isGuest" | "reactions">;
