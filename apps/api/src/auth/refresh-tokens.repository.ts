import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";
import { publicUserSelect } from "../users/users.repository.js";

@Injectable()
export class RefreshTokensRepository {
  constructor(private readonly db: PrismaService) {}

  create(data: { userId: string; tokenHash: string; family: string; userAgent: string | null; expiresAt: Date }) {
    return this.db.refreshToken.create({ data, select: { id: true } });
  }

  findByHash(tokenHash: string) {
    return this.db.refreshToken.findUnique({ where: { tokenHash }, include: { user: { select: publicUserSelect } } });
  }

  /** Atomically claims a token for rotation. False if someone else already used it. */
  async claim(id: string): Promise<boolean> {
    const { count } = await this.db.refreshToken.updateMany({
      where: { id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return count === 1;
  }

  revokeFamily(family: string) {
    return this.db.refreshToken.updateMany({ where: { family, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  /** Ends one of the user's sessions. False if it isn't theirs or is already gone. */
  async revokeUserFamily(userId: string, family: string): Promise<boolean> {
    const { count } = await this.db.refreshToken.updateMany({
      where: { userId, family, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return count > 0;
  }

  /** Ends every session of the user except `keepFamily` (pass null to end them all). */
  revokeAllForUser(userId: string, keepFamily: string | null) {
    return this.db.refreshToken.updateMany({
      where: { userId, revokedAt: null, ...(keepFamily ? { family: { not: keepFamily } } : {}) },
      data: { revokedAt: new Date() },
    });
  }

  revokeByHash(tokenHash: string) {
    return this.db.refreshToken.updateMany({ where: { tokenHash, revokedAt: null }, data: { revokedAt: new Date() } });
  }

  /**
   * The user's live sessions: each family has exactly one unrevoked token (the latest rotation),
   * so its created_at is when that device was last active. Uses refresh_tokens_active_idx.
   */
  listActive(userId: string) {
    return this.db.refreshToken.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { family: true, userAgent: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
  }
}
