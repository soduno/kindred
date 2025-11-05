import type { ReactionKind } from "../generated/enums.js";
import { dateHoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";
import type { SeededPost } from "./seed-posts.js";

const MAX_REACTIONS = 9;
/** Love shows up most, like in real use. */
const WEIGHTED_KINDS: ReactionKind[] = ["love", "love", "love", "fire", "fire", "haha", "wow", "sad"];

export async function seedReactions({ db, random, people }: SeedContext, posts: SeededPost[]): Promise<void> {
  const rows: { postId: string; userId: string; kind: ReactionKind; createdAt: Date }[] = [];

  for (const post of posts) {
    const reactors = random.sample(
      people.filter((person) => person !== post.authorId),
      random.int(0, MAX_REACTIONS),
    );
    for (const userId of reactors) {
      rows.push({
        postId: post.id,
        userId,
        kind: random.pick(WEIGHTED_KINDS),
        createdAt: dateHoursAgo(random.between(0, post.hoursAgo)),
      });
    }
  }
  await db.reaction.createMany({ data: rows, skipDuplicates: true });
}
