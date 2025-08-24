import { Global, Inject, Module, type OnApplicationShutdown } from "@nestjs/common";
import type { Redis } from "ioredis";
import { AppConfig } from "../config/app.config.js";
import { PrismaService } from "./prisma.service.js";
import { RateLimiter } from "./rate-limiter.js";
import { createRedis, REDIS, REDIS_SUB } from "./redis.js";

@Global()
@Module({
  providers: [
    PrismaService,
    RateLimiter,
    { provide: REDIS, inject: [AppConfig], useFactory: (c: AppConfig) => createRedis(c.redisUrl) },
    { provide: REDIS_SUB, inject: [AppConfig], useFactory: (c: AppConfig) => createRedis(c.redisUrl) },
  ],
  exports: [PrismaService, RateLimiter, REDIS, REDIS_SUB],
})
export class InfraModule implements OnApplicationShutdown {
  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    @Inject(REDIS_SUB) private readonly sub: Redis,
  ) {}

  onApplicationShutdown() {
    this.redis.disconnect();
    this.sub.disconnect();
  }
}
