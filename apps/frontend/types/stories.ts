import type { Person } from "@/types/people";

export type StoryBackground = "brand" | "brand-deep" | "panel" | "canvas" | "light";

export type StoryFont = "bold" | "classic" | "mono";

export type StoryKind = "text" | "photo" | "poll";

export type StorySticker = "poll" | "location";

export type StoryAudience = "public" | "followers" | "close-friends";

export interface StoryFrame {
  id: string;
  kind: StoryKind;
  background: StoryBackground;
  font: StoryFont;
  text: string;
  imageUrl: string | null;
  /** Yes / No on a poll story, else empty. */
  options: string[];
  votes: number[];
  myVote: number | null;
  /** Location and @mention, shown as badges. */
  badges: string[];
  createdAt: string;
  seen: boolean;
}

export interface StoryUser extends Person {
  handle: string;
  firstName: string;
  frames: StoryFrame[];
}

export interface MyStory {
  id: string;
  title: string;
  background: StoryBackground;
  meta: string;
}

export interface StoryDraft {
  kind: Exclude<StoryKind, "poll">;
  text: string;
  photo: File | null;
  /** A local object URL for the preview until it's shared. */
  imageUrl: string | null;
  background: StoryBackground;
  font: StoryFont;
  stickers: StorySticker[];
  audience: StoryAudience;
}
