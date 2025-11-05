import { dateHoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

const FOLLOW_CHANCE = 0.6;
/** Fewer than there are people, so a couple are left to send a follow request instead. */
const FOLLOWERS_PER_REAL_USER = 6;
const FOLLOWING_PER_REAL_USER = 7;
const FOLLOW_REQUESTS_PER_REAL_USER = 2;

interface FollowRow {
  followerId: string;
  followeeId: string;
  createdAt: Date;
}

/** The sample people follow each other, and every real user gets followers and people to follow. */
export async function seedFollows({ db, random, people, realUsers }: SeedContext): Promise<void> {
  const follows: FollowRow[] = [];

  for (const followerId of people) {
    for (const followeeId of people) {
      if (followerId === followeeId || !random.chance(FOLLOW_CHANCE)) continue;
      follows.push({ followerId, followeeId, createdAt: dateHoursAgo(random.between(48, 1500)) });
    }
  }

  for (const realUser of realUsers) {
    for (const person of random.sample(people, FOLLOWERS_PER_REAL_USER)) {
      follows.push({ followerId: person, followeeId: realUser, createdAt: dateHoursAgo(random.between(0.5, 96)) });
    }
    for (const person of random.sample(people, FOLLOWING_PER_REAL_USER)) {
      follows.push({ followerId: realUser, followeeId: person, createdAt: dateHoursAgo(random.between(48, 500)) });
    }
  }

  await db.follow.createMany({ data: follows, skipDuplicates: true });
}

/** A couple of people who don't follow each real user yet ask to, so Requests has something in it. */
export async function seedFollowRequests({ db, random, people, realUsers }: SeedContext): Promise<void> {
  for (const realUser of realUsers) {
    const followers = await db.follow.findMany({ where: { followeeId: realUser }, select: { followerId: true } });
    const following = new Set(followers.map((follow) => follow.followerId));
    const askers = random.sample(
      people.filter((person) => !following.has(person)),
      FOLLOW_REQUESTS_PER_REAL_USER,
    );
    await db.followRequest.createMany({
      data: askers.map((requesterId) => ({
        requesterId,
        targetId: realUser,
        createdAt: dateHoursAgo(random.between(0.5, 48)),
      })),
      skipDuplicates: true,
    });
  }
}
