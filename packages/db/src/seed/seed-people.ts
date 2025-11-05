import type { PrismaClient } from "../generated/client.js";
import { SEED_PEOPLE } from "./data/people.js";
import { SEED_EMAIL_DOMAIN, SEED_PASSWORD } from "./seed.constants.js";
import { dateHoursAgo, hoursAgo } from "./seed-clock.js";
import { hashPassword } from "./seed-password.js";
import type { SeedRandom } from "./seed-random.js";

/** Matches user@kindred.local and the older user@seed.kindred.local alike. */
const seededEmail = { endsWith: SEED_EMAIL_DOMAIN };

/** Deletes the previous run's people; everything they made goes with them (ON DELETE CASCADE). */
export async function removeSamplePeople(db: PrismaClient): Promise<number> {
  const { count } = await db.user.deleteMany({ where: { email: seededEmail } });
  return count;
}

/** The people around the real users, with real names, active within the last day. */
export async function createSamplePeople(db: PrismaClient, random: SeedRandom): Promise<string[]> {
  const passwordHash = hashPassword(SEED_PASSWORD);
  const rows = SEED_PEOPLE.map((person, index) => ({
    ...hoursAgo(24 * (90 - index * 5)),
    handle: person.handle,
    email: `${person.handle}@${SEED_EMAIL_DOMAIN}`,
    displayName: person.displayName,
    bio: person.bio,
    location: person.location,
    country: "DK",
    passwordHash,
    emailVerifiedAt: new Date(),
    lastSeenAt: dateHoursAgo(random.between(0.1, 20)),
  }));

  await db.user.createMany({ data: rows });
  return rows.map((row) => row.id);
}

export async function findRealUsers(db: PrismaClient): Promise<string[]> {
  const users = await db.user.findMany({ where: { NOT: { email: seededEmail } }, select: { id: true } });
  return users.map((user) => user.id);
}
