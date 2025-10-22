import { Injectable } from "@nestjs/common";
import type { AccountBody } from "@some/contracts";
import { PrismaService } from "../infra/prisma.service.js";
import { publicUserSelect } from "../users/users.repository.js";

const profileSelect = {
  ...publicUserSelect,
  bio: true,
  location: true,
  postCount: true,
  followerCount: true,
  followingCount: true,
} as const;

const accountSelect = {
  handle: true,
  displayName: true,
  email: true,
  bio: true,
  location: true,
  passwordChangedAt: true,
} as const;

/** The PATCH fields as stored: an empty bio or location becomes null. */
export type AccountUpdate = Partial<Omit<AccountBody, "bio" | "location">> & {
  bio?: string | null;
  location?: string | null;
};

@Injectable()
export class AccountRepository {
  constructor(private readonly db: PrismaService) {}

  /** One indexed row; the counts are denormalized, never COUNT(*). */
  findProfile(id: string) {
    return this.db.user.findUnique({ where: { id }, select: profileSelect });
  }

  findAccount(id: string) {
    return this.db.user.findUnique({ where: { id }, select: accountSelect });
  }

  update(id: string, data: AccountUpdate) {
    return this.db.user.update({ where: { id }, data, select: accountSelect });
  }
}
