import { Injectable } from "@nestjs/common";
import { PrismaService } from "../infra/prisma.service.js";

@Injectable()
export class PasswordResetTokensRepository {
  constructor(private readonly db: PrismaService) {}

  /** A new token replaces any unused one, so only the newest emailed link works. */
  replace(userId: string, tokenHash: string, expiresAt: Date) {
    const now = new Date();
    return this.db.$transaction([
      this.db.passwordResetToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: now } }),
      this.db.passwordResetToken.create({ data: { userId, tokenHash, expiresAt }, select: { id: true } }),
    ]);
  }

  /**
   * Spends the token and sets the new password in one transaction: the token is claimed atomically
   * (so two tabs can't both use it), and every session is ended. The link proves the email is theirs,
   * so a not yet activated account is activated too. Returns false if the token is unknown, used or expired.
   */
  async consume(tokenHash: string, passwordHash: string): Promise<boolean> {
    return this.db.$transaction(async (tx) => {
      const now = new Date();
      const token = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        select: { id: true, userId: true },
      });
      if (!token) return false;
      const { count } = await tx.passwordResetToken.updateMany({
        where: { id: token.id, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (count !== 1) return false;
      await tx.user.update({ where: { id: token.userId }, data: { passwordHash, passwordChangedAt: now } });
      await tx.user.updateMany({ where: { id: token.userId, emailVerifiedAt: null }, data: { emailVerifiedAt: now } });
      await tx.refreshToken.updateMany({ where: { userId: token.userId, revokedAt: null }, data: { revokedAt: now } });
      return true;
    });
  }
}
