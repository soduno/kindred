import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";
import { mayWriteOnWall } from "../wall/wall-policy.query.js";
import type { ProfileRow } from "./profile-row.js";

@Injectable()
export class ProfilesRepository {
  constructor(private readonly db: PrismaService) {}

  /** The profile plus how the viewer stands to it, in one round trip. Handles are case-insensitive. */
  async byHandle(handle: string, viewerId: string): Promise<ProfileRow | null> {
    const rows = await this.db.$queryRaw<ProfileRow[]>`
      SELECT u.id, u.handle, u.display_name, u.avatar_url, u.bio, u.location,
             u.post_count, u.follower_count, u.following_count, u.is_private,
             EXISTS (SELECT 1 FROM follows
                      WHERE follower_id = ${viewerId}::uuid AND followee_id = u.id) AS following,
             EXISTS (SELECT 1 FROM follow_requests
                      WHERE requester_id = ${viewerId}::uuid AND target_id = u.id) AS requested,
             EXISTS (SELECT 1 FROM follows
                      WHERE follower_id = u.id AND followee_id = ${viewerId}::uuid) AS follows_you,
             ${mayWriteOnWall("u", viewerId)} AS can_post_on_wall
        FROM users u
       WHERE u.handle = ${handle}::citext`;
    return rows[0] ?? null;
  }
}
