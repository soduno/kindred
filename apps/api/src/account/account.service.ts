import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { type AccountBody, type AccountDto, DEMO_HANDLES, type ProfileDto } from "@some/contracts";
import { takenField } from "../auth/unique-violation.js";
import { AppConfig } from "../config/app.config.js";
import { AccountRepository, type AccountUpdate } from "./account.repository.js";

type AccountRow = NonNullable<Awaited<ReturnType<AccountRepository["findAccount"]>>>;

const toAccount = (row: AccountRow): AccountDto => ({
  handle: row.handle,
  displayName: row.displayName,
  email: row.email,
  bio: row.bio ?? "",
  location: row.location ?? "",
  passwordChangedAt: row.passwordChangedAt?.toISOString() ?? null,
});

@Injectable()
export class AccountService {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly config: AppConfig,
  ) {}

  async profile(userId: string): Promise<ProfileDto> {
    const row = await this.accounts.findProfile(userId);
    if (!row) throw new NotFoundException();
    return row;
  }

  async account(userId: string): Promise<AccountDto> {
    const row = await this.accounts.findAccount(userId);
    if (!row) throw new NotFoundException();
    return toAccount(row);
  }

  /** An empty bio or location is stored as null, so "none" has one representation. */
  async update(userId: string, patch: Partial<AccountBody>): Promise<AccountDto> {
    if (patch.handle !== undefined || patch.email !== undefined) await this.assertNotDemo(userId);
    const data: AccountUpdate = {
      ...patch,
      ...(patch.bio !== undefined ? { bio: patch.bio || null } : {}),
      ...(patch.location !== undefined ? { location: patch.location || null } : {}),
    };
    try {
      return toAccount(await this.accounts.update(userId, data));
    } catch (e) {
      const field = takenField(e);
      if (field) throw new ConflictException(`${field}_taken`);
      throw e;
    }
  }

  /** Demo login finds the demo accounts by handle, so guests mustn't rename them. */
  private async assertNotDemo(userId: string): Promise<void> {
    if (!this.config.demoLogin) return;
    const row = await this.accounts.findAccount(userId);
    if (row && (DEMO_HANDLES as readonly string[]).includes(row.handle)) throw new ForbiddenException("demo_account");
  }
}
