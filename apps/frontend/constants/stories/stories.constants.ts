import type { StoryAudience, StoryBackground, StoryFont, StoryKind, StorySticker } from "@/types/stories";

export const STORIES_PATH = "/stories";
export const NEW_STORY_PATH = "/stories/new";
export const STORY_TEXT_MAX = 140;
export const TOAST_MS = 1800;

export const STORY_KINDS: { id: Exclude<StoryKind, "poll">; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "photo", label: "Photo" },
];

export const STORY_BACKGROUNDS: { id: StoryBackground; label: string }[] = [
  { id: "brand", label: "Tomato" },
  { id: "brand-deep", label: "Deep red" },
  { id: "panel", label: "Panel" },
  { id: "canvas", label: "Night" },
  { id: "light", label: "Light" },
];

export const STORY_FONTS: { id: StoryFont; label: string }[] = [
  { id: "bold", label: "Bold" },
  { id: "classic", label: "Classic" },
  { id: "mono", label: "Mono" },
];

export const STORY_STICKERS: { id: StorySticker; label: string }[] = [
  { id: "poll", label: "Poll" },
  { id: "location", label: "Location" },
];

/** The location sticker shows where I live; this when my profile has no city. */
export const DEFAULT_STORY_LOCATION = "Copenhagen";

export const STORY_AUDIENCES: { id: StoryAudience; label: string; hint: string; name: string }[] = [
  { id: "public", label: "Public", hint: "Anyone on Kindred can see it.", name: "everyone" },
  { id: "followers", label: "Followers", hint: "People who follow you can see it.", name: "followers" },
  { id: "close-friends", label: "Close friends", hint: "Only your close friends list.", name: "close friends" },
];

export const POLL_OPTIONS = ["Yes", "No"];
