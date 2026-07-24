import { z } from "zod";

export const EnvSchema = z.object({
  NODE_ENV: z.string().default("development"),
  API_PORT: z.coerce.number().default(40002),
  DATABASE_URL: z.string().min(1),
  DATABASE_POOL_SIZE: z.coerce.number().default(10),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().default(900),
  REFRESH_TOKEN_DAYS: z.coerce.number().default(30),
  WEB_ORIGIN: z.string().default("http://localhost:30002"),
  /** Sender of account emails (password reset). */
  MAIL_FROM: z.string().default("SoMe <no-reply@localhost>"),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().default(30),
  ACTIVATION_TTL_HOURS: z.coerce.number().default(48),
  /** Leave SMTP_HOST empty to print emails to the log instead of sending them. */
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  /** Where uploaded images are stored, and the public URL they are served from. */
  MEDIA_DIR: z.string().default("storage/media"),
  MEDIA_PUBLIC_URL: z.string().default("http://localhost:40002/media"),
  /** Lets anyone log in as the demo accounts without a password. Never on a real installation. */
  DEMO_LOGIN: z.stringbool().default(false),
});
