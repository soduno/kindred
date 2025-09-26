import { Inject, Injectable } from "@nestjs/common";
import type { ServerEvent } from "@some/contracts";
import type { Redis } from "ioredis";
import { REDIS, REDIS_SUB } from "../infra/redis.js";

export type Listener = (payload: string) => void;

/**
 * Redis 7 sharded pub/sub (SPUBLISH/SSUBSCRIBE) fan-out across API instances;
 * sharded channels route by key slot, so this keeps working on a Redis Cluster. Each process holds ONE subscriber
 * connection and reference-counts channels, so 10k sockets cost 10k map
 * entries, not 10k Redis connections. Events are serialized once on publish
 * and the string is written to every socket as-is.
 */
@Injectable()
export class EventBus {
  private readonly listeners = new Map<string, Set<Listener>>();

  constructor(
    @Inject(REDIS) private readonly pub: Redis,
    @Inject(REDIS_SUB) private readonly sub: Redis,
  ) {
    sub.on("smessage", (channel: string, payload: string) => {
      const set = this.listeners.get(channel);
      if (set) for (const l of set) l(payload);
    });
  }

  /** Resolves to the number of subscribed API processes that received it. */
  async publish(channel: string, event: ServerEvent): Promise<number> {
    return Number(await this.pub.spublish(channel, JSON.stringify(event)));
  }

  async on(channel: string, l: Listener): Promise<void> {
    let set = this.listeners.get(channel);
    if (!set) {
      set = new Set();
      this.listeners.set(channel, set);
      await this.sub.ssubscribe(channel);
    }
    set.add(l);
  }

  async off(channel: string, l: Listener): Promise<void> {
    const set = this.listeners.get(channel);
    if (!set?.delete(l) || set.size > 0) return;
    this.listeners.delete(channel);
    await this.sub.sunsubscribe(channel);
  }

  /** For metrics/tests. */
  get channelCount() {
    return this.listeners.size;
  }
}
