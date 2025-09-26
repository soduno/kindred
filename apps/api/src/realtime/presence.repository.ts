import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

@Injectable()
export class PresenceRepository {
  constructor(private readonly db: PrismaService) {}

  async showsOnline(userId: string): Promise<boolean> {
    const settings = await this.db.userSettings.findUnique({ where: { userId }, select: { showOnline: true } });
    return settings?.showOnline ?? true;
  }

  async markSeen(userId: string): Promise<Date> {
    const { lastSeenAt } = await this.db.user.update({
      where: { id: userId },
      data: { lastSeenAt: new Date() },
      select: { lastSeenAt: true },
    });
    return lastSeenAt ?? new Date();
  }

  /** People I follow and people who follow me: the ones who see me in their quick chat. */
  async friendIds(userId: string): Promise<string[]> {
    const rows = await this.db.$queryRaw<{ id: string }[]>`
      SELECT followee_id AS id FROM follows WHERE follower_id = ${userId}::uuid
      UNION
      SELECT follower_id FROM follows WHERE followee_id = ${userId}::uuid`;
    return rows.map((row) => row.id);
  }
}
