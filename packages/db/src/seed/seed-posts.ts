import { POST_BODIES, REPLY_BODIES, WALL_BODIES } from "./data/posts.js";
import { hoursAgo, hoursSince } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

const POSTS_PER_PERSON = 3;
const OLDEST_POST_HOURS = 24 * 12;
const MAX_REPLIES = 3;
/** How often a reply gets an answer of its own. */
const ANSWER_CHANCE = 0.3;
const REAL_POSTS_TO_ENGAGE = 8;
const WALL_POSTS_PER_REAL_USER = 2;

export interface SeededPost {
  id: string;
  authorId: string;
  hoursAgo: number;
}

interface PostRow {
  id: string;
  createdAt: Date;
  authorId: string;
  body: string;
  replyToId?: string;
  wallOwnerId?: string;
  wallStatus?: "approved";
}

/** Top-level posts by the sample people. Returns them with the real users' latest posts, for replies and reactions. */
export async function seedPosts({ db, random, people, realUsers }: SeedContext): Promise<SeededPost[]> {
  const bodies = random.sample(POST_BODIES, POST_BODIES.length);
  const rows: PostRow[] = [];
  const posts: SeededPost[] = [];

  for (const authorId of people) {
    for (let i = 0; i < POSTS_PER_PERSON; i++) {
      const age = random.between(0.3, OLDEST_POST_HOURS);
      const stamp = hoursAgo(age);
      rows.push({ ...stamp, authorId, body: bodies.pop() ?? random.pick(POST_BODIES) });
      posts.push({ id: stamp.id, authorId, hoursAgo: age });
    }
  }
  await db.post.createMany({ data: rows });

  const realPosts = await db.post.findMany({
    where: { authorId: { in: realUsers }, replyToId: null, communityId: null, deletedAt: null },
    orderBy: { id: "desc" },
    take: REAL_POSTS_TO_ENGAGE * Math.max(realUsers.length, 1),
    select: { id: true, authorId: true, createdAt: true },
  });
  for (const post of realPosts) {
    posts.push({ id: post.id, authorId: post.authorId, hoursAgo: hoursSince(post.createdAt) });
  }
  return posts;
}

/**
 * Replies from people other than the author, always after the post, and now and then an answer to
 * one of them (threads stay one level deep, like the API keeps them). Returns all of them.
 */
export async function seedReplies(context: SeedContext, posts: SeededPost[]): Promise<SeededPost[]> {
  const replies = await createReplies(context, posts, MAX_REPLIES);
  const answered = replies.filter(() => context.random.chance(ANSWER_CHANCE));
  const answers = await createReplies(context, answered, 1);
  return [...replies, ...answers];
}

async function createReplies(
  { db, random, people }: SeedContext,
  parents: SeededPost[],
  maxPerParent: number,
): Promise<SeededPost[]> {
  const rows: PostRow[] = [];
  const created: SeededPost[] = [];

  for (const parent of parents) {
    const repliers = random.sample(
      people.filter((person) => person !== parent.authorId),
      random.int(maxPerParent === 1 ? 1 : 0, maxPerParent),
    );
    for (const authorId of repliers) {
      const age = random.between(parent.hoursAgo * 0.05, parent.hoursAgo * 0.95);
      const stamp = hoursAgo(age);
      rows.push({ ...stamp, authorId, body: random.pick(REPLY_BODIES), replyToId: parent.id });
      created.push({ id: stamp.id, authorId, hoursAgo: age });
    }
  }
  await db.post.createMany({ data: rows });
  return created;
}

/** Approved posts on each real user's profile wall. */
export async function seedWallPosts({ db, random, people, realUsers }: SeedContext): Promise<void> {
  const rows: PostRow[] = [];

  for (const wallOwnerId of realUsers) {
    for (const authorId of random.sample(people, WALL_POSTS_PER_REAL_USER)) {
      rows.push({
        ...hoursAgo(random.between(2, 120)),
        authorId,
        body: random.pick(WALL_BODIES),
        wallOwnerId,
        wallStatus: "approved",
      });
    }
  }
  await db.post.createMany({ data: rows });
}
