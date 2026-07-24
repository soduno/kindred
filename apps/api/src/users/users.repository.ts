import { Injectable } from "@nestjs/common";
import type { PublicUser } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";

export const publicUserSelect = { id: true, handle: true, displayName: true, avatarUrl: true } as const;

export interface NewUser {
  handle: string;
  displayName: string;
  email: string;
  country?: string;
  passwordHash: string;
}

@Injectable()
export class UsersRepository {
  constructor(private readonly db: PrismaService) {}

  /** Creates the user and their default feed settings in one transaction. */
  create(data: NewUser): Promise<PublicUser> {
    return this.db.user.create({ data: { ...data, feedSettings: { create: {} } }, select: publicUserSelect });
  }

  /** By username, or by email when the identifier contains "@" (both columns are CITEXT). */
  findCredentials(identifier: string) {
    const where = identifier.includes("@") ? { email: identifier } : { handle: identifier };
    return this.db.user.findUnique({
      where,
      select: { ...publicUserSelect, passwordHash: true, emailVerifiedAt: true },
    });
  }

  /** Served by the unique index on handle. */
  findPublicByHandles(handles: readonly string[]): Promise<PublicUser[]> {
    return this.db.user.findMany({
      where: { handle: { in: [...handles] } },
      orderBy: { handle: "asc" },
      select: publicUserSelect,
    });
  }

  findPasswordHash(id: string) {
    return this.db.user.findUnique({ where: { id }, select: { passwordHash: true } });
  }

  findIdByEmail(email: string) {
    return this.db.user.findUnique({
      where: { email },
      select: { id: true, email: true, displayName: true, emailVerifiedAt: true },
    });
  }

  updatePassword(id: string, passwordHash: string) {
    return this.db.user.update({
      where: { id },
      data: { passwordHash, passwordChangedAt: new Date() },
      select: { id: true },
    });
  }
}
