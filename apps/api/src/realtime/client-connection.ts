import type { Logger } from "@nestjs/common";
import { type ClientEvent, channels, MAX_POST_SUBSCRIPTIONS } from "@some/contracts";
import type { WebSocket } from "ws";
import type { EventBus } from "./event-bus.service.js";
import { HEARTBEAT_INTERVAL_MS } from "./realtime.constants.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (value: unknown): value is string => typeof value === "string" && UUID.test(value);

export interface ConnectionHooks {
  onTyping: (conversationId: string) => Promise<void>;
  /** The socket answered a heartbeat. */
  onAlive: () => Promise<void>;
  onClose: () => Promise<void>;
}

/**
 * State for one authenticated socket: its channel subscriptions and heartbeat.
 * The gateway creates one per connection; everything is released on close.
 */
export class ClientConnection {
  private readonly channels = new Set<string>();
  private readonly heartbeat: ReturnType<typeof setInterval>;
  private alive = true;
  private readonly send = (payload: string) => {
    if (this.socket.readyState === this.socket.OPEN) this.socket.send(payload);
  };

  constructor(
    private readonly socket: WebSocket,
    private readonly userId: string,
    private readonly bus: EventBus,
    private readonly log: Logger,
    private readonly hooks: ConnectionHooks,
  ) {
    socket.on("pong", () => {
      this.alive = true;
      hooks.onAlive().catch((e) => this.log.error(e));
    });
    socket.on("message", (raw) => this.onMessage(raw.toString()));
    socket.on("close", () => this.dispose());
    // Drop half-open connections (mobile networks) so their subscriptions are released.
    this.heartbeat = setInterval(() => this.checkAlive(), HEARTBEAT_INTERVAL_MS);
  }

  async start(): Promise<void> {
    await this.join(channels.user(this.userId));
    this.send(JSON.stringify({ type: "ready", userId: this.userId }));
  }

  private onMessage(raw: string): void {
    let msg: ClientEvent;
    try {
      msg = JSON.parse(raw) as ClientEvent;
    } catch {
      return;
    }
    switch (msg.type) {
      case "ping":
        this.send('{"type":"pong"}');
        break;
      case "subscribe":
        this.each(msg.posts, (id) => this.join(channels.post(id)));
        break;
      case "unsubscribe":
        this.each(msg.posts, (id) => this.leave(channels.post(id)));
        break;
      case "typing":
        if (isUuid(msg.conversationId)) this.hooks.onTyping(msg.conversationId).catch((e) => this.log.error(e));
        break;
    }
  }

  private each(ids: unknown, fn: (id: string) => Promise<void>): void {
    if (!Array.isArray(ids)) return;
    Promise.all(ids.slice(0, MAX_POST_SUBSCRIPTIONS).map((id) => fn(String(id)))).catch((e) => this.log.error(e));
  }

  private async join(channel: string): Promise<void> {
    // +1 for the user's own channel.
    if (this.channels.has(channel) || this.channels.size > MAX_POST_SUBSCRIPTIONS) return;
    this.channels.add(channel);
    await this.bus.on(channel, this.send);
  }

  private async leave(channel: string): Promise<void> {
    if (this.channels.delete(channel)) await this.bus.off(channel, this.send);
  }

  private checkAlive(): void {
    if (!this.alive) {
      this.socket.terminate();
      return;
    }
    this.alive = false;
    this.socket.ping();
  }

  private dispose(): void {
    clearInterval(this.heartbeat);
    this.hooks.onClose().catch((e) => this.log.error(e));
    for (const ch of this.channels) this.bus.off(ch, this.send).catch((e) => this.log.error(e));
    this.channels.clear();
  }
}
