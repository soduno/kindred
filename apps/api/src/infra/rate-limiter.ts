import { Inject, Injectable } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS } from "./redis.js";

/** Fixed-window counters in Redis: one round trip per hit (INCR + EXPIRE NX, pipelined). */
@Injectable()
export class RateLimiter {
  constructor(@Inject(REDIS) private readonly redis: Redis) {}

  /** Counts a hit; false once `limit` hits have happened within `windowSeconds`. */
  async hit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
    const result = await this.redis.multi().incr(`rl:${key}`).expire(`rl:${key}`, windowSeconds, "NX").exec();
    const count = Number(result?.[0]?.[1] ?? 0);
    return count <= limit;
  }

  /** True while the key is at or over `limit`, without counting a hit. */
  async isBlocked(key: string, limit: number): Promise<boolean> {
    return Number((await this.redis.get(`rl:${key}`)) ?? 0) >= limit;
  }

  async reset(key: string): Promise<void> {
    await this.redis.del(`rl:${key}`);
  }
}
