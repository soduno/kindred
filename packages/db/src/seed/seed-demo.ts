import { existsSync } from "node:fs";
import { readdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { PrismaClient } from "../generated/client.js";
import { DEMO_PEOPLE } from "./data/demo-people.js";
import { DEMO_EMAIL_DOMAIN, REFERENCE_COMMUNITY_SLUGS } from "./seed.constants.js";
import { dateHoursAgo, hoursAgo } from "./seed-clock.js";
import { hashPassword, randomPassword } from "./seed-password.js";
import type { SeedRandom } from "./seed-random.js";

const DEMO_ACCOUNT_AGE_HOURS = 24 * 120;
const OLDEST_DEMO_POST_HOURS = 24 * 10;
const FRIENDS_SINCE_HOURS = 24 * 60;
/** The API resolves MEDIA_DIR from its own folder, so the seed does too. */
const API_DIR = "../../apps/api";
const DEFAULT_MEDIA_DIR = "storage/media";

/** Deletes every account and everything made with them; only the migration's reference data stays. */
export async function wipeForDemo(db: PrismaClient): Promise<void> {
  await db.$executeRaw`TRUNCATE users CASCADE`;
  await db.community.deleteMany({ where: { slug: { notIn: REFERENCE_COMMUNITY_SLUGS } } });
}

/**
 * Empties the API's media folder. The seed uploads nothing, so every file in it is a guest's. The folder
 * itself stays, since in Docker it is a mounted volume. Returns how many files went.
 */
export async function removeUploads(): Promise<number> {
  const dir = resolve(API_DIR, process.env.MEDIA_DIR ?? DEFAULT_MEDIA_DIR);
  if (!existsSync(dir)) return 0;
  const files = await readdir(dir);
  await Promise.all(files.map((file) => rm(join(dir, file), { recursive: true, force: true })));
  return files.length;
}

/**
 * The demo accounts, with a few posts of their own and following each other. Nobody knows their
 * password: they are only reached through demo login. Returns their ids.
 */
export async function createDemoPeople(db: PrismaClient, random: SeedRandom): Promise<string[]> {
  const passwordHash = hashPassword(randomPassword());
  const accounts = DEMO_PEOPLE.map((person, index) => ({
    person,
    user: {
      ...hoursAgo(DEMO_ACCOUNT_AGE_HOURS - index * 24),
      handle: person.handle,
      email: `${person.handle}@${DEMO_EMAIL_DOMAIN}`,
      displayName: person.displayName,
      bio: person.bio,
      location: person.location,
      country: "DK",
      passwordHash,
      emailVerifiedAt: new Date(),
      lastSeenAt: dateHoursAgo(random.between(0.1, 2)),
    },
  }));
  await db.user.createMany({ data: accounts.map(({ user }) => user) });

  const posts = accounts.flatMap(({ person, user }) =>
    person.posts.map((body) => ({ ...hoursAgo(random.between(1, OLDEST_DEMO_POST_HOURS)), authorId: user.id, body })),
  );
  await db.post.createMany({ data: posts });

  const ids = accounts.map(({ user }) => user.id);
  const follows = ids.flatMap((followerId) =>
    ids
      .filter((followeeId) => followeeId !== followerId)
      .map((followeeId) => ({ followerId, followeeId, createdAt: dateHoursAgo(FRIENDS_SINCE_HOURS) })),
  );
  await db.follow.createMany({ data: follows });
  return ids;
}
