import type { FeedPost } from "@/types/feed";
import type { Person } from "@/types/people";

export interface PostReply {
  id: string;
  author: Person;
  handle: string;
  createdAt: string;
  body: string;
  reactionLabel: string;
  /** An answer to another reply, shown indented under it. */
  isReply: boolean;
}

export interface PostDetail {
  post: FeedPost;
  followingAuthor: boolean;
  replyCount: number;
  repostCount: number;
  replies: PostReply[];
}
