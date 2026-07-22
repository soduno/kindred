import { existsSync } from "node:fs";
import { createPrismaClient } from "../index.js";
import { SEED_PEOPLE } from "./data/people.js";
import { SEED_EMAIL_DOMAIN, SEED_PASSWORD, SEED_RANDOM_SEED } from "./seed.constants.js";
import { seedCommunities } from "./seed-communities.js";
import type { SeedContext } from "./seed-context.js";
import { recountCounters } from "./seed-counters.js";
import { createDemoPeople, removeUploads, wipeForDemo } from "./seed-demo.js";
import { seedFollowRequests, seedFollows } from "./seed-follows.js";
import { seedListings } from "./seed-listings.js";
import { seedConversationsBetweenPeople, seedMessages } from "./seed-messages.js";
import { seedNotifications } from "./seed-notifications.js";
import { randomPassword } from "./seed-password.js";
import { createSamplePeople, findRealUsers, removeSamplePeople } from "./seed-people.js";
import { seedPosts, seedReplies, seedWallPosts } from "./seed-posts.js";
import { createRandom } from "./seed-random.js";
import { seedReactions } from "./seed-reactions.js";
import { seedStories } from "./seed-stories.js";

const ENV_FILE = "../../.env";
/** `node dist/seed/seed.js --demo` wipes every account first and seeds around the demo accounts. */
const DEMO_FLAG = "--demo";

/**
 * Fills the database with sample people and everything they do, around the accounts that already exist.
 * In demo mode those are only the demo accounts, recreated from scratch.
 */
async function seed(): Promise<void> {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const demo = process.argv.includes(DEMO_FLAG);
  if (demo && process.env.DEMO_LOGIN !== "true") {
    throw new Error("The demo reset deletes every account, so it only runs with DEMO_LOGIN=true");
  }

  const db = createPrismaClient(url, 4);
  try {
    const random = createRandom(SEED_RANDOM_SEED);
    let removedUploads = 0;
    if (demo) {
      await wipeForDemo(db);
      removedUploads = await removeUploads();
      await createDemoPeople(db, random);
    }
    const removed = await removeSamplePeople(db);
    const realUsers = await findRealUsers(db);
    // A demo is public, so the sample people get a password nobody knows instead of the development one.
    const people = await createSamplePeople(db, random, demo ? randomPassword() : SEED_PASSWORD);
    const context: SeedContext = { db, random, people, realUsers };

    await seedFollows(context);
    await seedFollowRequests(context);
    const posts = await seedPosts(context);
    const replies = await seedReplies(context, posts);
    await seedWallPosts(context);
    const discussions = await seedCommunities(context);
    await seedReactions(context, [...posts, ...replies, ...discussions]);
    await seedMessages(context);
    await seedConversationsBetweenPeople(context);
    await seedStories(context);
    await seedListings(context);
    await seedNotifications(context);
    await recountCounters(db);

    if (demo) {
      console.log(`Reset the demo and deleted ${removedUploads} uploaded files.`);
      console.log(`Seeded ${people.length} sample people around ${realUsers.length} demo accounts.`);
      return;
    }
    console.log(`Removed ${removed} sample people from the last run.`);
    console.log(`Seeded ${people.length} sample people around ${realUsers.length} real users.`);
    console.log(
      `Sign in as ${SEED_PEOPLE[0]?.handle}@${SEED_EMAIL_DOMAIN}; every sample password is ${SEED_PASSWORD}.`,
    );
  } finally {
    await db.$disconnect();
  }
}

await seed();
