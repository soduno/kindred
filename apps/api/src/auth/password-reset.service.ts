import { randomBytes } from "node:crypto";
import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { AppConfig } from "../config/app.config.js";
import { RateLimiter } from "../infra/rate-limiter.js";
import { Mailer } from "../mail/mailer.js";
import { UsersRepository } from "../users/users.repository.js";
import {
  RESET_REQUEST_EMAIL_LIMIT,
  RESET_REQUEST_IP_LIMIT,
  RESET_REQUEST_WINDOW_SECONDS,
  RESET_TOKEN_BYTES,
} from "./auth.constants.js";
import { PasswordHasher } from "./password.hasher.js";
import { PasswordResetTokensRepository } from "./password-reset-tokens.repository.js";
import { hashToken } from "./token-hash.js";

@Injectable()
export class PasswordResetService {
  private readonly log = new Logger(PasswordResetService.name);

  constructor(
    private readonly users: UsersRepository,
    private readonly tokens: PasswordResetTokensRepository,
    private readonly passwords: PasswordHasher,
    private readonly limiter: RateLimiter,
    private readonly mailer: Mailer,
    private readonly config: AppConfig,
  ) {}

  /**
   * Answers the same way whether or not the email has an account. The lookup and the email happen
   * after the response, so timing doesn't tell either.
   */
  async request(email: string, ip: string): Promise<void> {
    if (!(await this.limiter.hit(`reset-ip:${ip}`, RESET_REQUEST_IP_LIMIT, RESET_REQUEST_WINDOW_SECONDS))) {
      throw new HttpException("too_many_attempts", HttpStatus.TOO_MANY_REQUESTS);
    }
    setImmediate(() => {
      this.deliver(email).catch((e: unknown) => this.log.error("Password reset email failed", e as Error));
    });
  }

  /** Sets the new password from an emailed token; every session is logged out. */
  async confirm(token: string, password: string): Promise<void> {
    const passwordHash = await this.passwords.hash(password);
    if (!(await this.tokens.consume(hashToken(token), passwordHash))) {
      throw new BadRequestException("invalid_reset_token");
    }
  }

  private async deliver(email: string): Promise<void> {
    const key = `reset-email:${email.toLowerCase()}`;
    if (!(await this.limiter.hit(key, RESET_REQUEST_EMAIL_LIMIT, RESET_REQUEST_WINDOW_SECONDS))) return;
    const user = await this.users.findIdByEmail(email);
    if (!user?.email) return;

    const token = randomBytes(RESET_TOKEN_BYTES).toString("base64url");
    const minutes = this.config.passwordResetTtlMinutes;
    await this.tokens.replace(user.id, hashToken(token), new Date(Date.now() + minutes * 60_000));

    const link = `${this.config.webOrigin}/reset-password?token=${token}`;
    await this.mailer.send({
      to: user.email,
      subject: "Reset your password",
      text: [
        `Hi ${user.displayName},`,
        "",
        "Someone asked to reset the password for your account. If it was you, choose a new one here:",
        link,
        "",
        `The link works once and expires in ${minutes} minutes. If you didn't ask for it, ignore this email.`,
      ].join("\n"),
    });
  }
}
