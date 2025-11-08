import type { StoryAudience, StoryBackground, StoryFont } from "../../generated/enums.js";

export interface SeedStory {
  personIndex: number;
  body: string;
  background: StoryBackground;
  font: StoryFont;
  location?: string;
  hasPoll?: boolean;
  /** Close friends stories go to every real user, whom the author puts on the list. */
  audience?: StoryAudience;
  hoursAgo: number;
}

export const SEED_STORIES: SeedStory[] = [
  { personIndex: 0, body: "Studio day ☕", background: "tomato", font: "bold", hoursAgo: 2 },
  {
    personIndex: 2,
    body: "Blue hour at the harbour",
    background: "night",
    font: "classic",
    location: "Aarhus Ø",
    hoursAgo: 5,
  },
  {
    personIndex: 3,
    body: "New beat tonight. Should I post it?",
    background: "deep_red",
    font: "bold",
    hasPoll: true,
    hoursAgo: 7,
  },
  { personIndex: 4, body: "Shipped it 🚀", background: "panel", font: "mono", hoursAgo: 11 },
  {
    personIndex: 0,
    body: "Just for you: sneak peek of the new studio",
    background: "deep_red",
    font: "classic",
    audience: "close_friends",
    hoursAgo: 3,
  },
  {
    personIndex: 8,
    body: "Developing three rolls today",
    background: "light",
    font: "classic",
    hoursAgo: 16,
  },
  {
    personIndex: 5,
    body: "Repair café on Saturday, bring your broken things",
    background: "tomato",
    font: "bold",
    location: "Refshaleøen",
    hoursAgo: 20,
  },
];
