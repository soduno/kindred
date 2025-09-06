import { Injectable, NotFoundException } from "@nestjs/common";
import type { SessionDto } from "@some/contracts";
import { describeUserAgent } from "./describe-user-agent.js";
import { RefreshTokensRepository } from "./refresh-tokens.repository.js";

/** A session is a refresh-token family: one per login, on one device. */
@Injectable()
export class SessionsService {
  constructor(private readonly refreshTokens: RefreshTokensRepository) {}

  async list(userId: string, currentSessionId: string): Promise<SessionDto[]> {
    const rows = await this.refreshTokens.listActive(userId);
    return rows.map((row) => ({
      id: row.family,
      device: describeUserAgent(row.userAgent),
      location: null,
      lastActiveAt: row.createdAt.toISOString(),
      current: row.family === currentSessionId,
    }));
  }

  /** The device keeps its access token until it expires (≤ 15 min), then can't refresh. */
  async end(userId: string, sessionId: string): Promise<void> {
    if (!(await this.refreshTokens.revokeUserFamily(userId, sessionId))) throw new NotFoundException();
  }
}
