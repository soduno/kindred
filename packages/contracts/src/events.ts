import type { Badges, MessageDto, MessageReactionDto, NotificationDto, ReactionCounts } from "./schemas.js";

/**
 * Server -> client. One WebSocket per client carries every live event.
 * `seq` is a per-connection sequence id; reconnect/resume builds on it.
 */
export type ServerEvent =
  | { type: "ready"; userId: string }
  | { type: "reaction.updated"; postId: string; reactionTotal: number; reactions: ReactionCounts }
  /**
   * Someone I follow (or I, in another tab) posted. Only ids: the feed refetches, so the server's
   * filters (muted words, private accounts) still decide what shows.
   */
  | { type: "post.created"; postId: string; authorId: string }
  | { type: "message.created"; message: MessageDto }
  /** Someone in the conversation reacted to a message (or took it back); carries all its reactions. */
  | { type: "message.reactions"; conversationId: string; messageId: string; reactions: MessageReactionDto[] }
  | { type: "notification.created"; notification: NotificationDto }
  | { type: "typing"; conversationId: string; userId: string }
  | { type: "badges"; badges: Partial<Badges> }
  /** Sent to someone's followers and followees when they come online or go offline. */
  | { type: "presence"; userId: string; online: boolean; lastSeenAt: string | null }
  | { type: "pong" };

/** Client -> server. Clients subscribe to the posts on screen and unsubscribe when they scroll away. */
export type ClientEvent =
  | { type: "subscribe"; posts: string[] }
  | { type: "unsubscribe"; posts: string[] }
  /** I'm typing in a conversation; the server relays it to the other person as `typing`. */
  | { type: "typing"; conversationId: string }
  | { type: "ping" };

/** Redis pub/sub channel names (from the plan: post:{id}, user:{id}). */
export const channels = {
  user: (userId: string) => `user:${userId}`,
  post: (postId: string) => `post:${postId}`,
};
