import { Controller, Get, Inject, ServiceUnavailableException } from "@nestjs/common";
import type { Redis } from "ioredis";
import { PrismaService } from "../infra/prisma.service.js";
import { REDIS } from "../infra/redis.js";

@Controller("health")
export class HealthController {
  constructor(
    private readonly db: PrismaService,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  /** Liveness: the process is up. */
  @Get()
  live() {
    return { ok: true };
  }

  /** Readiness: dependencies answer. Used by Docker/Caddy health checks. */
  @Get("ready")
  async ready() {
    try {
      await Promise.all([this.db.$queryRaw`SELECT 1`, this.redis.ping()]);
      return { ok: true };
    } catch {
      throw new ServiceUnavailableException({ ok: false });
    }
  }
}
