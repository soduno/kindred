/** "them" is the sample person, "me" is the real user they're talking to. */
export interface SeedMessageLine {
  from: "them" | "me";
  body: string;
}

export const MESSAGE_THREADS: SeedMessageLine[][] = [
  [
    { from: "them", body: "Hey! Are you going to the makers meetup on Thursday?" },
    { from: "me", body: "Planning to, yes. Are you?" },
    { from: "them", body: "Yes! I'm bringing the synth I found at the flea market." },
    { from: "me", body: "Ha, I need to hear that thing." },
    { from: "them", body: "It's very loud. You've been warned." },
    { from: "them", body: "See you there 🙌" },
  ],
  [
    { from: "me", body: "Thanks for the feedback on the onboarding screens." },
    { from: "them", body: "Of course! The second step is much clearer now." },
    { from: "them", body: "One small thing: the back button is easy to miss." },
    { from: "me", body: "Good catch, I'll make it more visible." },
    { from: "them", body: "Send me the next version when it's ready?" },
  ],
  [
    { from: "them", body: "Is the camera still for sale?" },
    { from: "me", body: "It is! Want to come and see it?" },
    { from: "them", body: "Could I come by Saturday around noon?" },
    { from: "me", body: "Saturday works. I'll send you the address." },
    { from: "them", body: "Perfect, thanks!" },
  ],
  [
    { from: "them", body: "Did you see the new Postgres release notes?" },
    { from: "me", body: "Not yet, anything good?" },
    { from: "them", body: "Faster vacuum and better planner stats. Our nightly job will love it." },
    { from: "me", body: "Nice. Let's try it on staging next week." },
    { from: "them", body: "Deal. I'll set up the branch." },
    { from: "them", body: "Branch is up, take a look when you have a minute." },
  ],
  [
    { from: "me", body: "Coffee tomorrow before work?" },
    { from: "them", body: "Yes please. The usual place at 8?" },
    { from: "me", body: "8 it is." },
  ],
  [
    { from: "them", body: "Your photo from the lakes was beautiful." },
    { from: "me", body: "Thank you! It was so cold my fingers stopped working." },
    { from: "them", body: "Worth it though. What film were you using?" },
    { from: "me", body: "Portra 400, pushed a stop." },
    { from: "them", body: "Going to try that next weekend." },
  ],
];
