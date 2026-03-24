export const messagesKeys = {
  all: ["messages"] as const,
  inbox: () => [...messagesKeys.all, "inbox"] as const,
  thread: (conversationId: string) => [...messagesKeys.all, "thread", conversationId] as const,
  friends: () => [...messagesKeys.all, "friends"] as const,
  /** Not fetched: the live listener writes when the other person last typed. */
  typing: (conversationId: string) => [...messagesKeys.all, "typing", conversationId] as const,
};
