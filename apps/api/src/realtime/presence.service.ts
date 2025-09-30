import { randomUUID } from "node:crypto";
import { Inject, Injectable, Logger } from "@nestjs/common";
import { channels } from "@some/contracts";
import type { Redis } from "ioredis";
import { REDIS } from "../infra/redis.js";
import { EventBus } from "./event-bus.service.js";
import { PresenceRepository } from "./presence.repository.js";
import { PRESENCE_TTL_MS } from "./realtime.constants.js";

const keyFor = (userId: string) => `presence:${userId}`;

/**
 * Who is online, across every API instance. Each socket is a member of the user's sorted set in
 * Redis, scored by when it expires; the heartbeat keeps pushing that forward. A crashed instance's
 * sockets simply expire, so nobody stays "online" forever.
 */
@Injectable()
export class PresenceService {
  private readonly log = new Logger(PresenceService.name);

  constructor(
    @Inject(REDIS) private readonly redis: Redis,
    private readonly presence: PresenceRepository,
    private readonly events: EventBus,
  ) {}

  /** Registers a new socket and returns its id. Tells friends when this is the user's first one. */
  async connect(userId: string): Promise<string> {
    const socketId = randomUUID();
    // Someone who hides their online status never shows up here, so nobody sees them come or go.
    if (!(await this.presence.showsOnline(userId))) return socketId;

    const wasOnline = await this.isOnline(userId);
    await this.redis
      .multi()
      .zadd(keyFor(userId), Date.now() + PRESENCE_TTL_MS, socketId)
      .pexpire(keyFor(userId), PRESENCE_TTL_MS)
      .exec();
    if (!wasOnline) this.announce(userId, true, null);
    return socketId;
  }

  /** Called on every heartbeat that got a pong. Only extends sockets that registered (XX). */
  async touch(userId: string, socketId: string): Promise<void> {
    const key = keyFor(userId);
    await this.redis
      .multi()
      .zadd(key, "XX", Date.now() + PRESENCE_TTL_MS, socketId)
      .pexpire(key, PRESENCE_TTL_MS)
      .exec();
  }

  /** Goes offline for everyone at once, when the user turns "show when I'm online" off. */
  async hide(userId: string): Promise<void> {
    const removed = await this.redis.del(keyFor(userId));
    if (removed > 0) this.announce(userId, false, null);
  }

  /** Drops the socket; when it was the user's last one, saves "last seen" and tells friends. */
  async disconnect(userId: string, socketId: string): Promise<void> {
    const removed = await this.redis.zrem(keyFor(userId), socketId);
    if (removed === 0 || (await this.isOnline(userId))) return;
    const lastSeenAt = await this.presence.markSeen(userId);
    this.announce(userId, false, lastSeenAt.toISOString());
  }

  /** The subset of `userIds` that has at least one live socket. */
  async onlineAmong(userIds: readonly string[]): Promise<Set<string>> {
    if (userIds.length === 0) return new Set();
    const now = Date.now();
    const pipeline = this.redis.pipeline();
    for (const id of userIds) pipeline.zcount(keyFor(id), now, "+inf");
    const results = (await pipeline.exec()) ?? [];
    return new Set(userIds.filter((_, i) => Number(results[i]?.[1] ?? 0) > 0));
  }

  private async isOnline(userId: string): Promise<boolean> {
    return (await this.redis.zcount(keyFor(userId), Date.now(), "+inf")) > 0;
  }

  private announce(userId: string, online: boolean, lastSeenAt: string | null): void {
    setImmediate(async () => {
      try {
        const friends = await this.presence.friendIds(userId);
        await Promise.all(
          friends.map((id) => this.events.publish(channels.user(id), { type: "presence", userId, online, lastSeenAt })),
        );
      } catch (error) {
        this.log.error("Couldn't announce presence", error as Error);
      }
    });
  }
}
