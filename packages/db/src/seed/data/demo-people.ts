import type { SeedPerson } from "./people.js";

export interface DemoPerson extends SeedPerson {
  posts: string[];
}

/** The handles must match DEMO_HANDLES in @some/contracts: demo login finds the accounts by them. */
export const DEMO_PEOPLE: DemoPerson[] = [
  {
    handle: "demo_1",
    displayName: "Alma Berg",
    bio: "Interaction designer. Sketchbooks, sourdough and long walks by the harbour.",
    location: "Christianshavn, Copenhagen",
    posts: [
      "Finally framed the prints from last summer's trip to Bornholm. The hallway looks like a gallery now.",
      "Hot take: a good empty state is worth more than a fancy onboarding flow.",
      "Anyone know a café in the city that's quiet enough to actually get work done on a Saturday?",
    ],
  },
  {
    handle: "demo_2",
    displayName: "Theo Kjær",
    bio: "Full-stack developer. Builds small tools, rides a very old bike.",
    location: "Aarhus",
    posts: [
      "Rewrote a slow report as one query instead of forty. From nine seconds to ninety milliseconds.",
      "First proper frost this morning. The bike ride to work was beautiful and absolutely freezing.",
      "Looking for people to join a small Thursday hack night in Aarhus. Bring a laptop, we bring coffee.",
    ],
  },
];
