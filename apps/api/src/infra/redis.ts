import { Redis } from "ioredis";

/** Command connection (also used for SPUBLISH). */
export const REDIS = Symbol("REDIS");
/** Dedicated subscriber connection: a connection in subscribe mode can't run other commands. */
export const REDIS_SUB = Symbol("REDIS_SUB");

export function createRedis(url: string): Redis {
  return new Redis(url, { maxRetriesPerRequest: null, enableAutoPipelining: true });
}
