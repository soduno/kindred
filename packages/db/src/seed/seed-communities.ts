import { DISCUSSION_REPLIES, SEED_DISCUSSIONS } from "./data/discussions.js";
import { dateHoursAgo, hoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";
import type { SeededPost } from "./seed-posts.js";

const MIN_COMMUNITIES_PER_PERSON = 2;
const MAX_COMMUNITIES_PER_PERSON = 4;
const COMMUNITIES_PER_REAL_USER = 2;
/** Real users last opened their communities this long ago, so newer discussions show as new. */
const REAL_USER_LAST_READ_HOURS = 24;
const MAX_DISCUSSION_REPLIES = 6;

/**
 * Memberships in the communities from the discussions migration, discussions by members, and their replies.
 * Returns the discussions and their comments, so they get votes and likes (reactions) like any post.
 */
export async function seedCommunities({ db, random, people, realUsers }: SeedContext): Promise<SeededPost[]> {
  const communities = await db.community.findMany({ select: { id: true, slug: true } });
  const membersBySlug = new Map<string, string[]>(communities.map((community) => [community.slug, []]));
  const memberships: { communityId: string; userId: string; joinedAt: Date; lastReadAt: Date }[] = [];

  const join = (userId: string, slugs: string[], lastReadHours: number) => {
    for (const community of communities.filter((c) => slugs.includes(c.slug))) {
      membersBySlug.get(community.slug)?.push(userId);
      const joinedAt = dateHoursAgo(random.between(lastReadHours + 24, 24 * 60));
      memberships.push({ communityId: community.id, userId, joinedAt, lastReadAt: dateHoursAgo(lastReadHours) });
    }
  };

  const slugs = communities.map((community) => community.slug);
  for (const person of people) {
    join(person, random.sample(slugs, random.int(MIN_COMMUNITIES_PER_PERSON, MAX_COMMUNITIES_PER_PERSON)), 0);
  }
  for (const realUser of realUsers) {
    join(realUser, random.sample(slugs, COMMUNITIES_PER_REAL_USER), REAL_USER_LAST_READ_HOURS);
  }
  await db.communityMember.createMany({ data: memberships, skipDuplicates: true });

  const discussions: SeededPost[] = [];
  const comments: SeededPost[] = [];
  for (const discussion of SEED_DISCUSSIONS) {
    const community = communities.find((c) => c.slug === discussion.communitySlug);
    const members = (membersBySlug.get(discussion.communitySlug) ?? []).filter((id) => people.includes(id));
    if (!community || members.length === 0) continue;

    const authorId = random.pick(members);
    const stamp = hoursAgo(discussion.hoursAgo);
    await db.post.create({
      data: {
        ...stamp,
        authorId,
        communityId: community.id,
        title: discussion.title,
        body: discussion.body,
        pinned: discussion.pinned ?? false,
      },
    });
    discussions.push({ id: stamp.id, authorId, hoursAgo: discussion.hoursAgo });

    const repliers = random.sample(
      people.filter((person) => person !== authorId),
      random.int(1, MAX_DISCUSSION_REPLIES),
    );
    const replies = repliers.map((replierId) => {
      const age = random.between(discussion.hoursAgo * 0.05, discussion.hoursAgo * 0.95);
      return { ...hoursAgo(age), age, authorId: replierId, body: random.pick(DISCUSSION_REPLIES) };
    });
    await db.post.createMany({
      data: replies.map(({ age: _, ...reply }) => ({ ...reply, replyToId: stamp.id })),
    });
    comments.push(...replies.map((reply) => ({ id: reply.id, authorId: reply.authorId, hoursAgo: reply.age })));
  }
  return [...discussions, ...comments];
}
