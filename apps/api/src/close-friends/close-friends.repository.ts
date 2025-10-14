import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";
import { publicUserSelect } from "../users/users.repository.js";
import { CLOSE_FRIENDS_LIMIT } from "./close-friends.constants.js";

@Injectable()
export class CloseFriendsRepository {
  constructor(private readonly db: PrismaService) {}

  async list(ownerId: string) {
    const rows = await this.db.closeFriend.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
      take: CLOSE_FRIENDS_LIMIT,
      select: { friend: { select: publicUserSelect } },
    });
    return rows.map((row) => row.friend);
  }

  async userExists(id: string): Promise<boolean> {
    return (await this.db.user.count({ where: { id } })) > 0;
  }

  async add(ownerId: string, friendId: string): Promise<void> {
    await this.db.$executeRaw`
      INSERT INTO close_friends (owner_id, friend_id) VALUES (${ownerId}::uuid, ${friendId}::uuid)
      ON CONFLICT DO NOTHING`;
  }

  async remove(ownerId: string, friendId: string): Promise<void> {
    await this.db.closeFriend.deleteMany({ where: { ownerId, friendId } });
  }
}
