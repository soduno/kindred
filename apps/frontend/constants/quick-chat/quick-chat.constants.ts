export type QuickChatFilter = "all" | "online" | "unread";

export const QUICK_CHAT_FILTERS: { id: QuickChatFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "online", label: "Online" },
  { id: "unread", label: "Unread" },
];

export const MAX_CHAT_WINDOWS = 2;
export const MESSAGES_PATH = "/messages";
