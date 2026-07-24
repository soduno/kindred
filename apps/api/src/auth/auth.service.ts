import { randomBytes, randomUUID } from "node:crypto";
import {
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { DEMO_HANDLES, type DemoLoginInput, type PublicUser, type RegisterResult, type Session } from "@some/contracts";
import { AppConfig } from "../config/app.config.js";
import { RateLimiter } from "../infra/rate-limiter.js";
import { UsersRepository } from "../users/users.repository.js";
import type { AccessClaims } from "./access-claims.js";
import { ActivationService } from "./activation.service.js";
import {
  DEMO_LOGIN_LIMIT,
  DEMO_LOGIN_WINDOW_SECONDS,
  LOGIN_FAILURE_LIMIT,
  LOGIN_FAILURE_WINDOW_SECONDS,
  REFRESH_TOKEN_BYTES,
  REGISTER_LIMIT,
  REGISTER_WINDOW_SECONDS,
} from "./auth.constants.js";
import type { ClientInfo } from "./client-info.js";
import type { RegisterDto } from "./dto/auth.dto.js";
import { PasswordHasher } from "./password.hasher.js";
import { RefreshTokensRepository } from "./refresh-tokens.repository.js";
import { hashToken } from "./token-hash.js";
import { takenField } from "./unique-violation.js";

export interface IssuedSession extends Session {
  refreshToken: string;
}

const tooMany = () => new HttpException("too_many_attempts", HttpStatus.TOO_MANY_REQUESTS);

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly refreshTokens: RefreshTokensRepository,
    private readonly passwords: PasswordHasher,
    private readonly activation: ActivationService,
    private readonly limiter: RateLimiter,
    private readonly jwt: JwtService,
    private readonly config: AppConfig,
  ) {}

  /** Creates the account and emails the activation link; there is no session until it is opened. */
  async register(input: RegisterDto, client: ClientInfo): Promise<RegisterResult> {
    if (!(await this.limiter.hit(`register:${client.ip}`, REGISTER_LIMIT, REGISTER_WINDOW_SECONDS))) throw tooMany();
    const { password, ...profile } = input;
    const passwordHash = await this.passwords.hash(password);
    let user: PublicUser;
    try {
      user = await this.users.create({ ...profile, passwordHash });
    } catch (e) {
      const field = takenField(e);
      if (field) throw new ConflictException(`${field}_taken`);
      throw e;
    }
    this.activation.sendAfterSignUp({ id: user.id, email: profile.email, displayName: user.displayName });
    return { email: profile.email };
  }

  /** Activates the account from the emailed link and logs it in. */
  async activate(token: string, client: ClientInfo): Promise<IssuedSession> {
    return this.issue(await this.activation.activate(token), client);
  }

  /** `identifier` is a username or an email. Failures are counted per IP and account. */
  async login(identifier: string, password: string, client: ClientInfo): Promise<IssuedSession> {
    const key = `login:${client.ip}:${identifier.toLowerCase()}`;
    if (await this.limiter.isBlocked(key, LOGIN_FAILURE_LIMIT)) throw tooMany();

    const found = await this.users.findCredentials(identifier);
    // Same error and roughly the same time either way, so accounts can't be enumerated.
    const ok = found ? await this.passwords.verify(password, found.passwordHash) : await this.dummyVerify(password);
    if (!found || !ok) {
      await this.limiter.hit(key, LOGIN_FAILURE_LIMIT, LOGIN_FAILURE_WINDOW_SECONDS);
      throw new UnauthorizedException("invalid_credentials");
    }
    await this.limiter.reset(key);
    // Only said once the password is right, so it doesn't reveal which accounts exist.
    if (!found.emailVerifiedAt) throw new ForbiddenException("account_not_activated");
    const { passwordHash: _, emailVerifiedAt: __, ...user } = found;
    return this.issue(user, client);
  }

  /** The accounts the login page offers; none unless DEMO_LOGIN is on. */
  async demoAccounts(): Promise<PublicUser[]> {
    if (!this.config.demoLogin) return [];
    return this.users.findPublicByHandles(DEMO_HANDLES);
  }

  /** Logs in as a demo account without a password. The route doesn't exist unless DEMO_LOGIN is on. */
  async loginAsDemo(handle: DemoLoginInput["handle"], client: ClientInfo): Promise<IssuedSession> {
    if (!this.config.demoLogin) throw new NotFoundException();
    if (!(await this.limiter.hit(`demo:${client.ip}`, DEMO_LOGIN_LIMIT, DEMO_LOGIN_WINDOW_SECONDS))) throw tooMany();
    const [user] = await this.users.findPublicByHandles([handle]);
    if (!user) throw new NotFoundException();
    return this.issue(user, client);
  }

  /**
   * Rotating refresh tokens: each is single-use. A spent token presented again
   * means it leaked, so the whole family (every descendant) is revoked.
   */
  async refresh(raw: string | undefined, client: ClientInfo): Promise<IssuedSession> {
    if (!raw) throw new UnauthorizedException("no_refresh_token");
    const token = await this.refreshTokens.findByHash(hashToken(raw));
    if (!token || token.expiresAt < new Date()) throw new UnauthorizedException("invalid_refresh_token");
    if (token.revokedAt || !(await this.refreshTokens.claim(token.id))) {
      await this.refreshTokens.revokeFamily(token.family);
      throw new UnauthorizedException("refresh_token_reused");
    }
    return this.issue(token.user, client, token.family);
  }

  async logout(raw: string | undefined): Promise<void> {
    if (raw) await this.refreshTokens.revokeByHash(hashToken(raw));
  }

  /** Changes the password and ends every other session; this one stays logged in. */
  async changePassword(userId: string, sessionId: string, current: string, next: string): Promise<void> {
    const found = await this.users.findPasswordHash(userId);
    if (!found || !(await this.passwords.verify(current, found.passwordHash))) {
      throw new UnauthorizedException("wrong_password");
    }
    await this.users.updatePassword(userId, await this.passwords.hash(next));
    await this.refreshTokens.revokeAllForUser(userId, sessionId);
  }

  private async issue(user: PublicUser, client: ClientInfo, family: string = randomUUID()): Promise<IssuedSession> {
    const refreshToken = randomBytes(REFRESH_TOKEN_BYTES).toString("base64url");
    await this.refreshTokens.create({
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      family,
      userAgent: client.userAgent,
      expiresAt: new Date(Date.now() + this.config.refreshTokenDays * 86_400_000),
    });
    const claims: AccessClaims = { sub: user.id, sid: family };
    return { accessToken: this.jwt.sign(claims), refreshToken, user };
  }

  /** Spend a hash's worth of time when the account doesn't exist. */
  private async dummyVerify(password: string): Promise<false> {
    await this.passwords.hash(password);
    return false;
  }
}
