import type { ReactionKind } from "../generated/enums.js";
import { SEED_STORIES } from "./data/stories.js";
import { dateHoursAgo, hoursAgo } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

const STORY_LIFETIME_HOURS = 24;
const MAX_VIEWERS = 8;
const REACTION_CHANCE = 0.3;
const STORY_REACTIONS: ReactionKind[] = ["love", "fire", "haha", "wow"];

/**
 * Text stories from the last day, with views, poll votes and reactions from the other sample people.
 * A close friends story puts every real user on its author's list, so they can see it.
 */
export async function seedStories({ db, random, people, realUsers }: SeedContext): Promise<void> {
  for (const story of SEED_STORIES) {
    const authorId = people[story.personIndex];
    if (!authorId) continue;

    const stamp = hoursAgo(story.hoursAgo);
    const audience = story.audience ?? "public";
    await db.story.create({
      data: {
        ...stamp,
        authorId,
        body: story.body,
        background: story.background,
        font: story.font,
        audience,
        location: story.location,
        hasPoll: story.hasPoll ?? false,
        expiresAt: dateHoursAgo(story.hoursAgo - STORY_LIFETIME_HOURS),
      },
    });
    if (audience === "close_friends") {
      await db.closeFriend.createMany({
        data: realUsers.map((friendId) => ({ ownerId: authorId, friendId })),
        skipDuplicates: true,
      });
    }

    const viewers = random.sample(
      people.filter((person) => person !== authorId),
      random.int(2, MAX_VIEWERS),
    );
    const viewedAt = () => dateHoursAgo(random.between(0, story.hoursAgo));
    await db.storyView.createMany({
      data: viewers.map((viewerId) => ({ storyId: stamp.id, viewerId, createdAt: viewedAt() })),
    });
    await db.storyReaction.createMany({
      data: viewers
        .filter(() => random.chance(REACTION_CHANCE))
        .map((userId) => ({ storyId: stamp.id, userId, kind: random.pick(STORY_REACTIONS), createdAt: viewedAt() })),
    });
    if (story.hasPoll) {
      await db.storyVote.createMany({
        data: viewers.map((voterId) => ({ storyId: stamp.id, voterId, yes: random.chance(0.7) })),
      });
    }
  }
}
