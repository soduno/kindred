import { EnvSchema } from "./env.schema.js";

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

/** Validated once at boot; injected as a plain class so tests can override it. */
export class AppConfig {
  readonly env: string;
  readonly port: number;
  readonly databaseUrl: string;
  readonly databasePoolSize: number;
  readonly redisUrl: string;
  readonly jwtSecret: string;
  readonly accessTokenTtlSeconds: number;
  readonly refreshTokenDays: number;
  readonly webOrigin: string;
  readonly mailFrom: string;
  readonly passwordResetTtlMinutes: number;
  readonly activationTtlHours: number;
  readonly smtp: SmtpConfig | null;
  readonly mediaDir: string;
  readonly mediaPublicUrl: string;
  readonly demoLogin: boolean;

  constructor(source: NodeJS.ProcessEnv = process.env) {
    const e = EnvSchema.parse(source);
    this.env = e.NODE_ENV;
    this.port = e.API_PORT;
    this.databaseUrl = e.DATABASE_URL;
    this.databasePoolSize = e.DATABASE_POOL_SIZE;
    this.redisUrl = e.REDIS_URL;
    this.jwtSecret = e.JWT_SECRET;
    this.accessTokenTtlSeconds = e.ACCESS_TOKEN_TTL_SECONDS;
    this.refreshTokenDays = e.REFRESH_TOKEN_DAYS;
    this.webOrigin = e.WEB_ORIGIN;
    this.mailFrom = e.MAIL_FROM;
    this.passwordResetTtlMinutes = e.PASSWORD_RESET_TTL_MINUTES;
    this.activationTtlHours = e.ACTIVATION_TTL_HOURS;
    this.smtp = e.SMTP_HOST
      ? { host: e.SMTP_HOST, port: e.SMTP_PORT, user: e.SMTP_USER ?? "", pass: e.SMTP_PASS ?? "" }
      : null;
    this.mediaDir = e.MEDIA_DIR;
    this.mediaPublicUrl = e.MEDIA_PUBLIC_URL.replace(/\/$/, "");
    this.demoLogin = e.DEMO_LOGIN;
  }

  get isProd() {
    return this.env === "production";
  }
}
