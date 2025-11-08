import { SEED_LISTINGS } from "./data/listings.js";
import { dateHoursAgo, hoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

const ORE_PER_KRONE = 100;
const SAVES_PER_REAL_USER = 3;
const SAVE_CHANCE = 0.2;

/** Marketplace listings without photos (the API shows a placeholder), and saves on them. */
export async function seedListings({ db, random, people, realUsers }: SeedContext): Promise<void> {
  const listings = SEED_LISTINGS.map((listing) => ({
    ...hoursAgo(random.between(1, 24 * 20)),
    sellerId: random.pick(people),
    title: listing.title,
    description: listing.description,
    priceAmount: listing.priceKroner * ORE_PER_KRONE,
    category: listing.category,
    area: listing.area,
    city: listing.city,
    condition: listing.condition,
    delivery: listing.delivery,
    payment: listing.payment,
  }));
  await db.listing.createMany({ data: listings });

  const saves: { userId: string; listingId: string; createdAt: Date }[] = [];
  for (const realUser of realUsers) {
    for (const listing of random.sample(listings, SAVES_PER_REAL_USER)) {
      saves.push({ userId: realUser, listingId: listing.id, createdAt: dateHoursAgo(random.between(0.5, 48)) });
    }
  }
  for (const person of people) {
    for (const listing of listings) {
      if (listing.sellerId === person || !random.chance(SAVE_CHANCE)) continue;
      saves.push({ userId: person, listingId: listing.id, createdAt: dateHoursAgo(random.between(0.5, 200)) });
    }
  }
  await db.listingSave.createMany({ data: saves, skipDuplicates: true });
}
