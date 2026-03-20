import type { ConnectionTab } from "@/types/connections";

export const CONNECTION_TABS: { id: ConnectionTab; label: string }[] = [
  { id: "followers", label: "Followers" },
  { id: "following", label: "Following" },
  { id: "requests", label: "Requests" },
  { id: "suggestions", label: "Suggestions" },
];

export const SEARCH_DELAY_MS = 250;

export const REQUESTS_NOTE =
  "Requests appear when your account is private. Approved people can see your posts and wall.";
