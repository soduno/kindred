import { z } from "zod";

/** Love, Haha, Fire, Wow, Sad and Dislike. Must match the Prisma enum. */
export const REACTION_KINDS = ["love", "haha", "fire", "wow", "sad", "dislike"] as const;
export const ReactionKind = z.enum(REACTION_KINDS);
export type ReactionKind = z.infer<typeof ReactionKind>;

/** Keyset pagination. Ids are UUIDv7, so `id < cursor ORDER BY id DESC` is the sort. No OFFSET anywhere. */
export const PageQuery = z.object({
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type PageQuery = z.infer<typeof PageQuery>;

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

// --- auth
/** ISO 3166-1 alpha-2, upper case. */
export const CountryCode = z.string().regex(/^[A-Z]{2}$/);

/**
 * POST /auth/register returns a RegisterResult, not a session: the account can't log in until the
 * link in the activation email is opened. 409 with message "handle_taken" or "email_taken".
 */
export const RegisterBody = z.object({
  handle: z.string().regex(/^[A-Za-z0-9_]{3,30}$/),
  displayName: z.string().trim().min(1).max(60),
  email: z.email().max(254),
  country: CountryCode.optional(),
  password: z.string().min(8).max(200),
});
export interface RegisterResult {
  /** Where the activation link was sent. */
  email: string;
}

/**
 * Activation. POST /auth/activate takes the token from the emailed link (/activate?token=…), activates
 * the account and returns a Session; 400 "invalid_activation_token" when it is unknown, used or expired.
 * POST /auth/activation sends a new link and answers 204 whether or not the email has an account waiting.
 */
export const ActivateAccountBody = z.object({ token: z.string().min(1).max(200) });
export const RequestActivationBody = z.object({ email: z.email().max(254) });

/**
 * POST /auth/login. `handle` takes a username or an email address. 429 after too many failures;
 * 403 "account_not_activated" when the password is right but the account isn't activated yet.
 */
export const LoginBody = z.object({ handle: z.string().trim().min(1).max(254), password: z.string().min(1).max(200) });

/** POST /auth/password: change it while logged in. 401 if the current one is wrong; other sessions end. */
export const ChangePasswordBody = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(8).max(200),
});

/**
 * Password reset. POST /auth/password-reset answers 204 whether or not the email exists, so it
 * can't be used to find accounts; the link in the email goes to /reset-password?token=….
 */
export const RequestPasswordResetBody = z.object({ email: z.email().max(254) });
/** POST /auth/password-reset/confirm. 400 when the token is invalid or expired. */
export const ResetPasswordBody = z.object({
  token: z.string().min(1).max(200),
  password: RegisterBody.shape.password,
});
/**
 * Demo login, for showing the project off; only when the API runs with DEMO_LOGIN=true. GET /auth/demo
 * lists the demo accounts as PublicUser[] (empty when it is off), POST /auth/demo logs in as one without
 * a password (404 when it is off). The hourly demo reset recreates them, so what guests do is undone.
 * Their handle and email can't be changed (403 "demo_account").
 */
export const DEMO_HANDLES = ["demo_1", "demo_2"] as const;
export const DemoLoginBody = z.object({ handle: z.enum(DEMO_HANDLES) });
export type DemoLoginInput = z.input<typeof DemoLoginBody>;

export type RegisterInput = z.input<typeof RegisterBody>;
export type LoginInput = z.input<typeof LoginBody>;
export type ChangePasswordInput = z.input<typeof ChangePasswordBody>;
export type RequestPasswordResetInput = z.input<typeof RequestPasswordResetBody>;
export type ResetPasswordInput = z.input<typeof ResetPasswordBody>;
export type ActivateAccountInput = z.input<typeof ActivateAccountBody>;
export type RequestActivationInput = z.input<typeof RequestActivationBody>;

export interface PublicUser {
  id: string;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
}
export interface Session {
  accessToken: string;
  user: PublicUser;
}

// --- posts
export const CreatePostBody = z.object({
  body: z.string().trim().min(1).max(5000),
  replyToId: z.uuid().optional(),
});
export type CreatePostInput = z.input<typeof CreatePostBody>;
export type ReactionCounts = Partial<Record<ReactionKind, number>>;
export interface PostDto {
  id: string;
  authorId: string;
  wallOwnerId: string | null;
  /** Set when the post is a discussion. */
  title: string | null;
  body: string;
  replyToId: string | null;
  reactionTotal: number;
  reactions: ReactionCounts;
  myReaction: ReactionKind | null;
  replyCount: number;
  repostCount: number;
  createdAt: string;
}

// --- feed
export const FEED_TABS = ["following", "for-you"] as const;
export const FeedTab = z.enum(FEED_TABS);
export type FeedTab = z.infer<typeof FeedTab>;

/** Order of the Following tab. For you is always ranked by the server. */
export const FEED_SORTS = ["latest", "top"] as const;
export const FeedSort = z.enum(FEED_SORTS);
export type FeedSort = z.infer<typeof FeedSort>;

/** GET /feed */
export const FeedQuery = PageQuery.extend({
  tab: FeedTab.default("for-you"),
  sort: FeedSort.default("latest"),
});

/** A post as the feed shows it: the author inline, and why it is there (For you suggestions only). */
export interface FeedItem extends PostDto {
  author: PublicUser;
  reason: string | null;
}

// --- profile
/** GET /me */
export interface ProfileDto extends PublicUser {
  bio: string | null;
  location: string | null;
  postCount: number;
  followerCount: number;
  followingCount: number;
}

// --- wall
/**
 * GET /users/:id/wall and GET /users/:id/posts return Page<FeedItem>. A wall post by someone else has
 * wallOwnerId = the owner. Pending ones: GET /me/wall/pending; POST .../:postId/approve, DELETE .../:postId.
 * DELETE /me/wall/:postId takes an approved guest post off the wall.
 */
export const WALL_AUDIENCES = ["everyone", "followers", "friends", "me"] as const;
export const WallAudience = z.enum(WALL_AUDIENCES);
export type WallAudience = z.infer<typeof WallAudience>;

/** GET /me/wall-settings, PATCH with any subset. */
export const WallSettingsBody = z.object({
  audience: WallAudience,
  reviewFirst: z.boolean(),
  showReposts: z.boolean(),
  showTagged: z.boolean(),
});
export type WallSettings = z.infer<typeof WallSettingsBody>;

/** POST /users/:id/wall writes on someone's wall; it waits for approval when they review first. */
export const WallPostBody = z.object({ body: CreatePostBody.shape.body });
export interface WallPostResult {
  post: FeedItem;
  pending: boolean;
}

// --- settings
/** GET /me/account; PATCH /me/account with any subset of AccountBody (409 when the handle is taken). */
export const AccountBody = z.object({
  displayName: RegisterBody.shape.displayName,
  handle: RegisterBody.shape.handle,
  email: z.email(),
  bio: z.string().trim().max(160),
  /** Shown on the profile, e.g. "Copenhagen". */
  location: z.string().trim().max(60),
});
export type AccountBody = z.infer<typeof AccountBody>;
/** PATCH answers 409 with message "handle_taken" or "email_taken". */
export interface AccountDto extends Omit<AccountBody, "email"> {
  /** null only for accounts made before email was required. */
  email: string | null;
  passwordChangedAt: string | null;
}

export const DM_AUDIENCES = ["everyone", "followers", "nobody"] as const;
export const DmAudience = z.enum(DM_AUDIENCES);
export type DmAudience = z.infer<typeof DmAudience>;

/**
 * GET /me/settings; PATCH /me/settings with any subset (nested groups replace as a whole).
 * Who may post on my wall lives in WallSettings.
 */
export const UserSettingsBody = z.object({
  privateAccount: z.boolean(),
  showOnline: z.boolean(),
  findableByEmail: z.boolean(),
  dmAudience: DmAudience,
  notifications: z.object({
    reactions: z.boolean(),
    replies: z.boolean(),
    follows: z.boolean(),
    messages: z.boolean(),
    emailDigest: z.boolean(),
  }),
  feed: z.object({ showReplies: z.boolean(), showReposts: z.boolean(), showSensitive: z.boolean() }),
  mutedWords: z.array(z.string().trim().min(1).max(40)).max(100),
});
export type UserSettings = z.infer<typeof UserSettingsBody> & { blockedCount: number };

/** GET /me/sessions; DELETE /me/sessions/:id logs that device out. */
export interface SessionDto {
  id: string;
  /** "Chrome on Windows" */
  device: string;
  location: string | null;
  lastActiveAt: string;
  current: boolean;
}

// --- stories
export const STORY_BACKGROUNDS = ["tomato", "deep_red", "panel", "night", "light"] as const;
export const StoryBackground = z.enum(STORY_BACKGROUNDS);
export type StoryBackground = z.infer<typeof StoryBackground>;
export const STORY_FONTS = ["bold", "classic", "mono"] as const;
export const StoryFont = z.enum(STORY_FONTS);
export type StoryFont = z.infer<typeof StoryFont>;
export const STORY_AUDIENCES = ["public", "followers", "close_friends"] as const;
export const StoryAudience = z.enum(STORY_AUDIENCES);
export type StoryAudience = z.infer<typeof StoryAudience>;
export const STORY_TEXT_MAX = 140;

/** POST /stories returns the StoryDto. Stories disappear after 24 hours. */
export const CreateStoryBody = z
  .object({
    /** The text, or the caption of a photo story. */
    body: z.string().trim().max(STORY_TEXT_MAX).default(""),
    /** From POST /media; makes it a photo story. */
    mediaId: z.uuid().optional(),
    background: StoryBackground,
    font: StoryFont,
    audience: StoryAudience,
    location: z.string().trim().min(1).max(40).optional(),
    mention: RegisterBody.shape.handle.optional(),
    poll: z.boolean().default(false),
  })
  .refine((story) => story.mediaId || story.body.length > 0, { message: "text_or_photo_required", path: ["body"] });
export type CreateStoryInput = z.input<typeof CreateStoryBody>;
/** POST /stories/:id/vote (a yes/no poll; one vote each, final). */
export const StoryVoteBody = z.object({ yes: z.boolean() });
/** PUT /stories/:id/reaction: sent to the author as a message too. */
export const StoryReactionBody = z.object({ kind: ReactionKind });
/** POST /stories/:id/reply: sent to the author as a message; returns { conversationId }. */
export const StoryReplyBody = z.object({ body: z.string().trim().min(1).max(1000) });

export interface StoryPoll {
  yes: number;
  no: number;
  /** My vote; null until I've voted. */
  myVote: boolean | null;
}
export interface StoryDto {
  id: string;
  body: string;
  background: StoryBackground;
  font: StoryFont;
  audience: StoryAudience;
  location: string | null;
  mention: string | null;
  /** Set on a photo story. */
  photoUrl: string | null;
  poll: StoryPoll | null;
  seen: boolean;
  createdAt: string;
  expiresAt: string;
}
/**
 * GET /stories: my own stories and those of people I follow, one group per person, oldest story
 * first inside a group. Mine come first, then groups with something unseen, then the rest.
 */
export interface StoryGroupDto {
  user: PublicUser;
  stories: StoryDto[];
  /** Every story in the group is seen. */
  seen: boolean;
}
/** GET /me/stories: my active stories with their numbers. GET /stories/:id/viewers lists who saw one. */
export interface MyStoryDto {
  id: string;
  body: string;
  background: StoryBackground;
  photoUrl: string | null;
  createdAt: string;
  viewCount: number;
  reactionCount: number;
}

// --- media
/** POST /media (multipart, one image in the field "file"): stored resized, as WebP, without metadata. */
export interface MediaDto {
  id: string;
  url: string;
  width: number;
  height: number;
}
export const MEDIA_MAX_BYTES = 10 * 1024 * 1024;
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"] as const;

// --- close friends
/** GET /me/close-friends lists them; PUT / DELETE /me/close-friends/:userId adds or removes one. */
export type CloseFriendDto = PublicUser;

// --- public profiles
/** How I stand to someone: myself, following them, waiting on a follow request, or neither. */
export type Relationship = "me" | "following" | "requested" | "none";
/**
 * GET /users/by-handle/:handle. `locked` when the account is private and I don't follow it:
 * then the wall and posts stay hidden.
 */
export interface PublicProfileDto extends ProfileDto {
  isPrivate: boolean;
  relationship: Relationship;
  followsYou: boolean;
  locked: boolean;
  /** Their wall settings let me write on their wall. */
  canPostOnWall: boolean;
}

// --- discovery
/** GET /users/suggestions. Following someone private sends a request (`requested`): POST /users/:id/follow. */
export interface SuggestionDto {
  user: PublicUser;
  mutualCount: number;
  requested: boolean;
}

// --- connections
export const CONNECTION_TABS = ["followers", "following", "requests", "suggestions"] as const;
export const ConnectionTab = z.enum(CONNECTION_TABS);
export type ConnectionTab = z.infer<typeof ConnectionTab>;

/** GET /me/connections?tab=&q=&cursor= returns Page<ConnectionDto>. */
export const ConnectionQuery = PageQuery.extend({
  tab: ConnectionTab,
  q: z.string().trim().max(60).optional(),
});
export interface ConnectionDto {
  user: PublicUser;
  online: boolean;
  following: boolean;
  followsMe: boolean;
  mutualCount: number;
  /** Why we suggest them, e.g. "In Copenhagen Makers". */
  context: string | null;
  /** Set on follow requests to me (tab=requests). */
  requestedAt: string | null;
}
/**
 * GET /me/connections/counts. Requests: POST /me/follow-requests/:userId/accept,
 * DELETE /me/follow-requests/:userId declines. Follow / unfollow: POST / DELETE /users/:id/follow.
 */
export interface ConnectionCounts {
  followers: number;
  following: number;
  requests: number;
}

// --- reactions
export const ReactBody = z.object({ kind: ReactionKind });
export interface ReactionResult {
  postId: string;
  reactionTotal: number;
  reactions: ReactionCounts;
  myReaction: ReactionKind | null;
}

// --- post detail
/** GET /posts/:id */
export interface PostDetailDto extends FeedItem {
  /** Whether I follow the author (drives the Follow button). */
  followingAuthor: boolean;
}
export const REPLY_SORTS = ["top", "latest"] as const;
export const ReplySort = z.enum(REPLY_SORTS);
export type ReplySort = z.infer<typeof ReplySort>;
/**
 * GET /posts/:id/replies?sort=&cursor= returns Page<FeedItem>: direct replies, each followed by its own
 * replies (replyToId = that reply). One level of nesting is shown: answering a nested reply puts the
 * new one in the same thread. New reply: POST /posts with replyToId. Follow: POST / DELETE /users/:id/follow.
 */
export const ReplyQuery = PageQuery.extend({ sort: ReplySort.default("top") });

// --- discussions
export const DISCUSSION_TABS = ["trending", "joined", "new"] as const;
export const DiscussionTab = z.enum(DISCUSSION_TABS);
export type DiscussionTab = z.infer<typeof DiscussionTab>;
export const DISCUSSION_TOPICS = ["dev", "music", "design", "photography", "local"] as const;
export const DiscussionTopic = z.enum(DISCUSSION_TOPICS);
export type DiscussionTopic = z.infer<typeof DiscussionTopic>;
/** `community` narrows the list to one community (its page). */
export const DiscussionQuery = PageQuery.extend({
  tab: DiscussionTab,
  topic: DiscussionTopic.optional(),
  community: z.uuid().optional(),
});

/**
 * GET /discussions?tab=&topic=&community=&cursor= returns Page<DiscussionDto>. A discussion is a post:
 * id is the post id, votes are its reactions (PUT /posts/:id/reaction), replies are posts answering it.
 */
export interface DiscussionDto {
  id: string;
  community: { id: string; slug: string; name: string };
  topic: DiscussionTopic;
  author: PublicUser;
  title: string;
  excerpt: string;
  pinned: boolean;
  voteCount: number;
  /** My vote on it, if any. */
  myReaction: ReactionKind | null;
  replyCount: number;
  lastReplyAt: string | null;
  createdAt: string;
}
/**
 * GET /communities lists every community; GET /communities/mine only mine, with `unread` discussions
 * since I last looked (POST /communities/mine/read). Join / leave: PUT / DELETE /communities/:id/membership.
 */
export interface CommunityDto {
  id: string;
  slug: string;
  name: string;
  topic: DiscussionTopic;
  description: string;
  memberCount: number;
  joined: boolean;
  unread: number;
}

/**
 * POST /communities starts a community: the founder joins it, and it answers with the CommunityDto.
 * 409 "name_taken" when another community already has the name.
 */
export const COMMUNITY_NAME_MAX = 60;
export const COMMUNITY_DESCRIPTION_MAX = 200;
export const CreateCommunityBody = z.object({
  name: z.string().trim().min(3).max(COMMUNITY_NAME_MAX),
  topic: DiscussionTopic,
  description: z.string().trim().max(COMMUNITY_DESCRIPTION_MAX).default(""),
});
export type CreateCommunityInput = z.input<typeof CreateCommunityBody>;

/** POST /discussions starts a discussion (and joins the community); answers with the post. */
export const CreateDiscussionBody = z.object({
  communityId: z.string().uuid(),
  title: z.string().trim().min(5).max(140),
  body: z.string().trim().min(1).max(5000),
});
export type CreateDiscussionInput = z.infer<typeof CreateDiscussionBody>;

// --- marketplace
export const LISTING_CATEGORIES = ["music", "bikes", "home", "cameras", "clothes", "tech"] as const;
export const ListingCategory = z.enum(LISTING_CATEGORIES);
export type ListingCategory = z.infer<typeof ListingCategory>;

/** GET /marketplace/listings?category=&q=&saved=&cursor= returns Page<ListingDto>. */
export const ListingQuery = PageQuery.extend({
  category: ListingCategory.optional(),
  q: z.string().trim().max(100).optional(),
  saved: z.coerce.boolean().optional(),
});
export interface ListingDto {
  id: string;
  title: string;
  /** In minor units (øre). */
  price: { amount: number; currency: string };
  category: ListingCategory;
  /** Neighbourhood, e.g. "Nørrebro". */
  area: string;
  seller: PublicUser;
  followingSeller: boolean;
  saved: boolean;
  imageUrl: string | null;
  createdAt: string;
}
/** GET /marketplace/listings/:id. Similar: GET /marketplace/listings/:id/similar returns ListingDto[]. */
export interface ListingDetailDto extends ListingDto {
  description: string;
  /** In order; url null until uploads exist, caption always. */
  photos: { url: string | null; caption: string }[];
  /** Key facts shown under the description: Condition, Delivery, Payment, … */
  details: { label: string; value: string }[];
  city: string;
  /** "Pickup or shipping" */
  delivery: string;
  seller: PublicUser & {
    online: boolean;
    memberSince: string;
    rating: number | null;
    ratingCount: number;
    soldCount: number;
    /** Typical time to answer a buyer, in minutes. */
    replyMinutes: number | null;
  };
}
/** POST /marketplace/listings creates a listing; DELETE /marketplace/listings/:id takes my own down. */
export const LISTING_PHOTOS_MAX = 8;
export const CreateListingBody = z.object({
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().max(4000).default(""),
  /** In minor units (øre). */
  priceAmount: z.number().int().min(0).max(100_000_000),
  category: ListingCategory,
  area: z.string().trim().min(2).max(40),
  city: z.string().trim().min(2).max(40),
  condition: z.string().trim().max(40).optional(),
  delivery: z.string().trim().min(2).max(60),
  payment: z.string().trim().max(60).optional(),
  photos: z
    .array(z.object({ mediaId: z.string().uuid(), caption: z.string().trim().max(80).default("") }))
    .max(LISTING_PHOTOS_MAX)
    .default([]),
});
export type CreateListingInput = z.input<typeof CreateListingBody>;

/** POST /marketplace/listings/:id/contact: sends the first message to the seller (opening a DM). */
export const ContactSellerBody = z.object({ body: z.string().trim().min(1).max(4000) });
export interface ContactSellerResult {
  conversationId: string;
}

/** GET /me/marketplace. Save / unsave: PUT / DELETE /marketplace/listings/:id/save. */
export interface MarketplaceSummaryDto {
  savedCount: number;
  location: { name: string; radiusKm: number };
}

// --- conversations / DMs
/**
 * POST /conversations starts (or finds) my conversation with someone and returns its InboxItem.
 * It shows up in their inbox with the first message.
 */
export const OpenConversationBody = z.object({ userId: z.uuid() });
export const InboxQuery = PageQuery.extend({ folder: z.enum(["general", "requests"]).default("general") });
export const SendMessageBody = z.object({ body: z.string().trim().min(1).max(4000) });
export const MarkReadBody = z.object({ messageId: z.uuid() });

export interface MessageDto {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

/**
 * Reactions on a message: Love or Dislike, one per person. PUT / DELETE
 * /conversations/:id/messages/:messageId/reaction answers with the message's reactions, which also
 * reach both people live as `message.reactions`.
 */
export const MESSAGE_REACTION_KINDS = ["love", "dislike"] as const;
export const MessageReactionKind = z.enum(MESSAGE_REACTION_KINDS);
export type MessageReactionKind = z.infer<typeof MessageReactionKind>;
export const MessageReactionBody = z.object({ kind: MessageReactionKind });
export interface MessageReactionDto {
  userId: string;
  kind: MessageReactionKind;
}
/** A message as a conversation shows it, with its reactions. */
export interface ThreadMessageDto extends MessageDto {
  reactions: MessageReactionDto[];
}
export interface MessageReactionsDto {
  conversationId: string;
  messageId: string;
  reactions: MessageReactionDto[];
}
/** GET /conversations?folder=&cursor= returns Page<InboxItem>, newest activity first. */
export interface InboxItem {
  id: string;
  otherUser: PublicUser;
  lastMessageAt: string | null;
  lastMessage: MessageDto | null;
  unread: number;
  online: boolean;
  /** Up to when the other person has read: my messages sent before this show "Seen". */
  otherReadAt: string | null;
}
/**
 * GET /me/chat-friends: everyone I follow or who follows me, for the quick chat. Unread first,
 * then online, then most recent activity.
 */
export interface ChatFriendDto {
  user: PublicUser;
  online: boolean;
  lastSeenAt: string | null;
  /** Null until one of us opens the conversation. */
  conversationId: string | null;
  unread: number;
  lastMessage: MessageDto | null;
}
/** General: people I talk with. Requests: first messages from people I don't follow. */
export const INBOX_FOLDERS = ["general", "requests"] as const;
export const InboxFolder = z.enum(INBOX_FOLDERS);
export type InboxFolder = z.infer<typeof InboxFolder>;
/**
 * GET /conversations/:id/messages?cursor= returns Page<ThreadMessageDto>, newest first.
 * POST /conversations/:id/messages (SendMessageBody) returns the ThreadMessageDto.
 * POST /conversations/:id/read (MarkReadBody) marks up to that message read.
 */

// --- notifications
export const NOTIFICATION_TYPES = ["reaction", "reply", "mention", "follow", "follow_request", "wall_post"] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export const NOTIFICATION_FILTERS = ["all", "mentions", "reactions", "follows"] as const;
export const NotificationFilter = z.enum(NOTIFICATION_FILTERS);
export type NotificationFilter = z.infer<typeof NotificationFilter>;
export const NotificationQuery = PageQuery.extend({ filter: NotificationFilter.default("all") });

/**
 * GET /notifications?filter=&cursor= returns Page<NotificationDto>; POST /notifications/read-all.
 * Grouped: `actors` holds the first two people, `actorCount` all of them.
 */
export interface NotificationDto {
  id: string;
  type: NotificationType;
  actors: PublicUser[];
  actorCount: number;
  /** The post it is about (reaction, reply, mention), else null. */
  postId: string | null;
  excerpt: string | null;
  /** For a single reaction: which one. */
  reactionKind: ReactionKind | null;
  /** For a follow: whether I already follow the first actor back. */
  followingBack: boolean;
  read: boolean;
  createdAt: string;
}
/** GET /me/badges: the sidebar's unread counts. Kept live by the realtime `badges` event. */
export interface Badges {
  notifications: number;
  messages: number;
}
