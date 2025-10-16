import { Prisma } from "@some/db";

/**
 * Whether `writerId` may write on the wall of the user aliased `owner`, by the owner's wall policy:
 * everyone, people who follow them, friends (we follow each other), or only themselves.
 * A private account's wall is never open to people who don't follow it.
 */
export function mayWriteOnWall(owner: string, writerId: string): Prisma.Sql {
  const ownerId = Prisma.raw(`${owner}.id`);
  const policy = Prisma.raw(`${owner}.wall_policy`);
  const isPrivate = Prisma.raw(`${owner}.is_private`);
  const follows = Prisma.sql`EXISTS (SELECT 1 FROM follows
                                      WHERE follower_id = ${writerId}::uuid AND followee_id = ${ownerId})`;
  const followedBack = Prisma.sql`EXISTS (SELECT 1 FROM follows
                                           WHERE follower_id = ${ownerId} AND followee_id = ${writerId}::uuid)`;
  return Prisma.sql`(
    ${ownerId} <> ${writerId}::uuid
    AND (NOT ${isPrivate} OR ${follows})
    AND CASE ${policy}
          WHEN 'everyone' THEN true
          WHEN 'followers' THEN ${follows}
          WHEN 'friends' THEN ${follows} AND ${followedBack}
          ELSE false
        END
  )`;
}
