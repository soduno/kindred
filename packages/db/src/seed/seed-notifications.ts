import type { NotificationType, ReactionKind } from "../generated/enums.js";
import { uuidv7 } from "../uuidv7.js";
import { hoursSince } from "./seed-clock.js";
import type { SeedContext } from "./seed-context.js";

/** Groups whose latest activity is older than this are already read. */
const READ_AFTER_HOURS = 36;

interface Group {
  recipientId: string;
  type: NotificationType;
  groupKey: string;
  subjectId: string | null;
  actors: { actorId: string; at: Date; kind?: ReactionKind }[];
}

/**
 * The notifications the API would have sent the real users for what the sample people did to them:
 * follows and follow requests, reactions and replies on their posts, and posts on their wall. Grouped like
 * the API groups them.
 */
export async function seedNotifications(context: SeedContext): Promise<void> {
  const groups = new Map<string, Group>();
  const add = (group: Omit<Group, "actors">, actor: Group["actors"][number]) => {
    const key = `${group.recipientId}:${group.groupKey}`;
    const existing = groups.get(key) ?? { ...group, actors: [] };
    existing.actors.push(actor);
    groups.set(key, existing);
  };

  for (const follow of await findFollows(context)) {
    const group = { recipientId: follow.followeeId, type: "follow" as const, groupKey: "follow", subjectId: null };
    add(group, { actorId: follow.followerId, at: follow.createdAt });
  }
  for (const request of await findFollowRequests(context)) {
    const group = {
      recipientId: request.targetId,
      type: "follow_request" as const,
      groupKey: "follow_request",
      subjectId: null,
    };
    add(group, { actorId: request.requesterId, at: request.createdAt });
  }
  for (const reaction of await findReactions(context)) {
    const { post } = reaction;
    const group = {
      recipientId: post.authorId,
      type: "reaction" as const,
      groupKey: `reaction:${post.id}`,
      subjectId: post.id,
    };
    add(group, { actorId: reaction.userId, at: reaction.createdAt, kind: reaction.kind });
  }
  for (const reply of await findReplies(context)) {
    const parent = reply.replyTo;
    if (!parent) continue;
    const group = {
      recipientId: parent.authorId,
      type: "reply" as const,
      groupKey: `reply:${parent.id}`,
      subjectId: parent.id,
    };
    add(group, { actorId: reply.authorId, at: reply.createdAt });
  }
  for (const wallPost of await findWallPosts(context)) {
    if (!wallPost.wallOwnerId) continue;
    const group = {
      recipientId: wallPost.wallOwnerId,
      type: "wall_post" as const,
      groupKey: "wall_post",
      subjectId: wallPost.id,
    };
    add(group, { actorId: wallPost.authorId, at: wallPost.createdAt });
  }

  for (const group of groups.values()) await createGroup(context.db, group);
}

async function createGroup(db: SeedContext["db"], group: Group): Promise<void> {
  const actors = [...group.actors].sort((a, b) => a.at.getTime() - b.at.getTime());
  const latest = actors.at(-1);
  if (!latest) return;

  const kinds = new Set(actors.map((actor) => actor.kind));
  const sameKind = kinds.size === 1 ? latest.kind : undefined;
  const id = uuidv7(latest.at.getTime());

  await db.notification.create({
    data: {
      id,
      recipientId: group.recipientId,
      type: group.type,
      actorId: latest.actorId,
      actorCount: new Set(actors.map((actor) => actor.actorId)).size,
      subjectId: group.subjectId,
      groupKey: group.groupKey,
      reactionKind: sameKind ?? null,
      readAt: hoursSince(latest.at) > READ_AFTER_HOURS ? latest.at : null,
      createdAt: latest.at,
    },
  });
  await db.notificationActor.createMany({
    data: actors.map((actor) => ({ notificationId: id, actorId: actor.actorId, createdAt: actor.at })),
    skipDuplicates: true,
  });
}

/** Everyone gets notified, the people as much as the real users, so any of them has a full bell. */
function everyone({ people, realUsers }: SeedContext): string[] {
  return [...realUsers, ...people];
}

function findFollows(context: SeedContext) {
  return context.db.follow.findMany({
    where: { followerId: { in: context.people }, followeeId: { in: everyone(context) } },
  });
}

function findFollowRequests({ db, people, realUsers }: SeedContext) {
  return db.followRequest.findMany({ where: { requesterId: { in: people }, targetId: { in: realUsers } } });
}

function findReactions(context: SeedContext) {
  return context.db.reaction.findMany({
    where: { userId: { in: context.people }, post: { authorId: { in: everyone(context) } } },
    include: { post: { select: { id: true, authorId: true } } },
  });
}

function findReplies(context: SeedContext) {
  return context.db.post.findMany({
    where: { authorId: { in: context.people }, replyTo: { authorId: { in: everyone(context) } } },
    select: { authorId: true, createdAt: true, replyTo: { select: { id: true, authorId: true } } },
  });
}

function findWallPosts({ db, people, realUsers }: SeedContext) {
  return db.post.findMany({
    where: { authorId: { in: people }, wallOwnerId: { in: realUsers } },
    select: { id: true, authorId: true, wallOwnerId: true, createdAt: true },
  });
}
