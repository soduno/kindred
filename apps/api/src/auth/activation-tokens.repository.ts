import { Injectable } from "@nestjs/common";
import type { PublicUser } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";
import { publicUserSelect } from "../users/users.repository.js";

@Injectable()
export class ActivationTokensRepository {
  constructor(private readonly db: PrismaService) {}

  /** A new token replaces any unused one, so only the newest emailed link works. */
  replace(userId: string, tokenHash: string, expiresAt: Date) {
    const now = new Date();
    return this.db.$transaction([
      this.db.activationToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: now } }),
      this.db.activationToken.create({ data: { userId, tokenHash, expiresAt }, select: { id: true } }),
    ]);
  }

  /**
   * Spends the token and activates the account in one transaction; the token is claimed atomically,
   * so two tabs can't both use it. Returns null if it is unknown, used or expired.
   */
  async consume(tokenHash: string): Promise<PublicUser | null> {
    return this.db.$transaction(async (tx) => {
      const now = new Date();
      const token = await tx.activationToken.findUnique({ where: { tokenHash }, select: { id: true, userId: true } });
      if (!token) return null;
      const { count } = await tx.activationToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (count !== 1) return null;
      return tx.user.update({ where: { id: token.userId }, data: { emailVerifiedAt: now }, select: publicUserSelect });
    });
  }
}
