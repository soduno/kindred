export interface SeedDiscussion {
  communitySlug: string;
  title: string;
  body: string;
  hoursAgo: number;
  pinned?: boolean;
}

export const SEED_DISCUSSIONS: SeedDiscussion[] = [
  {
    communitySlug: "backend-builders",
    title: "How do you handle counters without COUNT(*)?",
    body: "We denormalize follower and reaction counts onto the parent row and move them in the same transaction as the write. Curious what others do when a counter drifts.",
    hoursAgo: 5,
    pinned: true,
  },
  {
    communitySlug: "backend-builders",
    title: "Keyset pagination with a composite sort key",
    body: "Paging on (created_at, id) works well until rows move to the top. How do you keep pages stable when items get bumped?",
    hoursAgo: 30,
  },
  {
    communitySlug: "backend-builders",
    title: "Redis sharded pub/sub in production",
    body: "We moved our realtime fan-out to sharded pub/sub last month. Happy to answer questions about what broke and what didn't.",
    hoursAgo: 70,
  },
  {
    communitySlug: "interface-nerds",
    title: "Skeletons or spinners for slow lists?",
    body: "I keep coming back to skeletons that match the shape of the content. Has anyone measured whether they actually feel faster?",
    hoursAgo: 9,
  },
  {
    communitySlug: "interface-nerds",
    title: "Your favourite empty state copy",
    body: 'Share an empty state that made you smile. Ours currently says "You\'re all caught up." and I think we can do better.',
    hoursAgo: 52,
  },
  {
    communitySlug: "bedroom-producers",
    title: "Room treatment on a small budget",
    body: "Rented flat, can't drill. What actually made a difference for your mixes?",
    hoursAgo: 14,
  },
  {
    communitySlug: "bedroom-producers",
    title: "Share what you made this week",
    body: "Drop a link or a short description of what you worked on. Unfinished loops welcome.",
    hoursAgo: 40,
    pinned: true,
  },
  {
    communitySlug: "nordic-light",
    title: "Best spots for blue hour in Copenhagen",
    body: "Winter is here and blue hour is at 16:00. Where do you go? I'll start: the end of Langelinie pier.",
    hoursAgo: 3,
  },
  {
    communitySlug: "nordic-light",
    title: "Pushing Portra 400 in winter",
    body: "Anyone push Portra a stop for the dark months? How did the skin tones hold up?",
    hoursAgo: 60,
  },
  {
    communitySlug: "copenhagen-makers",
    title: "Looking for a shared workshop space",
    body: "A few of us want to rent a small space for woodworking and electronics. Anyone know a place in Nordvest or Amager?",
    hoursAgo: 20,
  },
  {
    communitySlug: "copenhagen-makers",
    title: "Repair café this Saturday on Refshaleøen",
    body: "Bring lamps, bikes, headphones, whatever is broken. We'll have soldering irons and coffee.",
    hoursAgo: 8,
  },
];

export const DISCUSSION_REPLIES: string[] = [
  "We do the same and run a nightly job that checks for drift. It's caught two bugs so far.",
  "Great question, following this thread.",
  "Tried both, and the honest answer is: it depends on how often it changes.",
  "This is really helpful, thank you for writing it up.",
  "I'd be up for joining, count me in.",
  "Langelinie is great, but try Amager Strandpark too.",
  "Heavy curtains and a bookshelf behind you. Cheapest upgrade I've made.",
  "We measured it: users rated the skeleton version as faster even when it wasn't.",
  "Do you have numbers on the latency before and after?",
  "I can bring a soldering station if someone brings the coffee.",
  "Pushed a stop all winter, skin tones were fine as long as I metered for the shadows.",
  'Mine just says "Nothing here yet." Now I feel bad.',
];
