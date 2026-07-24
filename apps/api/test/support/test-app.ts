import "reflect-metadata";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { Redis } from "ioredis";
import { createApp } from "../../src/bootstrap.js";
import { AppConfig } from "../../src/config/app.config.js";
import { PrismaService } from "../../src/infra/prisma.service.js";
import { REDIS } from "../../src/infra/redis.js";
import { captureMail } from "./mailbox.js";

const REFERENCE_COMMUNITIES = [
  "backend-builders",
  "interface-nerds",
  "bedroom-producers",
  "nordic-light",
  "copenhagen-makers",
];

/** Boots the real app against the Postgres and Redis in .env / CI service containers. */
export async function startTestApp(
  env: NodeJS.ProcessEnv = {},
): Promise<{ app: NestFastifyApplication; baseUrl: string; wsUrl: string }> {
  const config = new AppConfig({
    ...process.env,
    JWT_SECRET: process.env.JWT_SECRET ?? "x".repeat(32),
    MEDIA_DIR: join(tmpdir(), "some-test-media"),
    ...env,
  });
  const app = await createApp(config, { logger: false });
  captureMail(app);
  await app.listen({ port: 0, host: "127.0.0.1" });
  const { port } = app.getHttpServer().address() as { port: number };
  return { app, baseUrl: `http://127.0.0.1:${port}`, wsUrl: `ws://127.0.0.1:${port}/ws` };
}

export async function resetDb(app: NestFastifyApplication): Promise<void> {
  const db = app.get(PrismaService);
  await db.$executeRawUnsafe("TRUNCATE users CASCADE");
  // The communities from the discussions migration are reference data and stay; ones tests started go.
  await db.$executeRawUnsafe(
    `DELETE FROM communities WHERE slug NOT IN (${REFERENCE_COMMUNITIES.map((s) => `'${s}'`).join(", ")})`,
  );
  await db.$executeRawUnsafe("UPDATE communities SET member_count = 0");
}

/** Tests register many users from 127.0.0.1, so clear the rate-limit counters between them. */
export async function resetRateLimits(app: NestFastifyApplication): Promise<void> {
  const redis = app.get<Redis>(REDIS);
  const keys = await redis.keys("rl:*");
  if (keys.length > 0) await redis.del(...keys);
}

export const uniqueHandle = () => `u_${Math.random().toString(36).slice(2, 10)}`;

export function newUser(handle = uniqueHandle()) {
  return {
    handle,
    displayName: "Test User",
    email: `${handle}@example.com`,
    password: "correct horse battery",
  };
}
