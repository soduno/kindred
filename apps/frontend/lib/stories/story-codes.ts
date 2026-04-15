import type { StoryAudience as ApiAudience, StoryBackground as ApiBackground } from "@some/contracts";
import type { StoryAudience, StoryBackground } from "@/types/stories";

/** The API names backgrounds by colour; the app by theme token. */
export const BACKGROUND_TO_API: Record<StoryBackground, ApiBackground> = {
  brand: "tomato",
  "brand-deep": "deep_red",
  panel: "panel",
  canvas: "night",
  light: "light",
};

export const BACKGROUND_FROM_API: Record<ApiBackground, StoryBackground> = {
  tomato: "brand",
  deep_red: "brand-deep",
  panel: "panel",
  night: "canvas",
  light: "light",
};

export const AUDIENCE_TO_API: Record<StoryAudience, ApiAudience> = {
  public: "public",
  followers: "followers",
  "close-friends": "close_friends",
};
