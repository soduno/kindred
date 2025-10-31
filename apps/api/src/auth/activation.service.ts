import { randomBytes } from "node:crypto";
import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import type { PublicUser } from "@some/contracts";
import { AppConfig } from "../config/app.config.js";
import { RateLimiter } from "../infra/rate-limiter.js";
import { Mailer } from "../mail/mailer.js";
import { UsersRepository } from "../users/users.repository.js";
import { ActivationTokensRepository } from "./activation-tokens.repository.js";
import {
  ACTIVATION_REQUEST_EMAIL_LIMIT,
  ACTIVATION_REQUEST_IP_LIMIT,
  ACTIVATION_REQUEST_WINDOW_SECONDS,
  ACTIVATION_TOKEN_BYTES,
} from "./auth.constants.js";
import { hashToken } from "./token-hash.js";

interface Recipient {
  id: string;
  email: string;
  displayName: string;
}

@Injectable()
export class ActivationService {
  private readonly log = new Logger(ActivationService.name);

  constructor(
    private readonly users: UsersRepository,
    private readonly tokens: ActivationTokensRepository,
    private readonly limiter: RateLimiter,
    private readonly mailer: Mailer,
    private readonly config: AppConfig,
  ) {}

  /** Emails the activation link after the response; a failed email never fails the sign-up. */
  sendAfterSignUp(recipient: Recipient): void {
    setImmediate(() => {
      this.deliver(recipient).catch((e: unknown) => this.log.error("Activation email failed", e as Error));
    });
  }

  /**
   * A new link for an account still waiting for activation. Answers the same way whether or not
   * there is one, and looks it up after the response, so timing doesn't tell either.
   */
  async request(email: string, ip: string): Promise<void> {
    const allowed = await this.limiter.hit(
      `activation-ip:${ip}`,
      ACTIVATION_REQUEST_IP_LIMIT,
      ACTIVATION_REQUEST_WINDOW_SECONDS,
    );
    if (!allowed) throw new HttpException("too_many_attempts", HttpStatus.TOO_MANY_REQUESTS);

    setImmediate(() => {
      this.resend(email).catch((e: unknown) => this.log.error("Activation email failed", e as Error));
    });
  }

  /** Spends the token and activates the account; returns who it belongs to. */
  async activate(token: string): Promise<PublicUser> {
    const user = await this.tokens.consume(hashToken(token));
    if (!user) throw new BadRequestException("invalid_activation_token");
    return user;
  }

  private async resend(email: string): Promise<void> {
    const key = `activation-email:${email.toLowerCase()}`;
    if (!(await this.limiter.hit(key, ACTIVATION_REQUEST_EMAIL_LIMIT, ACTIVATION_REQUEST_WINDOW_SECONDS))) return;
    const user = await this.users.findIdByEmail(email);
    if (!user?.email || user.emailVerifiedAt) return;
    await this.deliver({ id: user.id, email: user.email, displayName: user.displayName });
  }

  private async deliver({ id, email, displayName }: Recipient): Promise<void> {
    const token = randomBytes(ACTIVATION_TOKEN_BYTES).toString("base64url");
    const hours = this.config.activationTtlHours;
    await this.tokens.replace(id, hashToken(token), new Date(Date.now() + hours * 3_600_000));

    const link = `${this.config.webOrigin}/activate?token=${token}`;
    await this.mailer.send({
      to: email,
      subject: "Activate your Kindred account",
      text: [
        `Hi ${displayName},`,
        "",
        "Welcome to Kindred! Open this link to activate your account:",
        link,
        "",
        `The link works once and expires in ${hours} hours. If you didn't sign up, ignore this email.`,
      ].join("\n"),
    });
  }
}
