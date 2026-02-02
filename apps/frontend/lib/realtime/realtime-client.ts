import type { ClientEvent, ServerEvent } from "@some/contracts";
import { WS_CLOSE } from "@some/contracts";

type Listener = (event: ServerEvent) => void;

const FIRST_RETRY_MS = 1_000;
const MAX_RETRY_MS = 30_000;

interface RealtimeAuth {
  /** The current access token, or null when signed out. */
  token: () => string | null;
  /** Gets a fresh access token after the server turned the old one away. */
  refresh: () => Promise<unknown>;
}

/**
 * One WebSocket per signed-in tab. It reconnects with backoff, and a socket closed as unauthorized
 * (an expired access token) refreshes the session before trying again.
 */
export class RealtimeClient {
  private socket: WebSocket | null = null;
  private readonly listeners = new Set<Listener>();
  /** Posts on screen, counted per watcher, so the server only hears when the first comes or the last goes. */
  private readonly watched = new Map<string, number>();
  private retryMs = FIRST_RETRY_MS;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private running = false;

  constructor(
    private readonly url: string,
    private readonly auth: RealtimeAuth,
  ) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.connect();
  }

  stop(): void {
    this.running = false;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.socket?.close();
    this.socket = null;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  send(event: ClientEvent): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(event));
  }

  /** Live reaction counts for these posts until `unwatchPosts`; survives reconnects. */
  watchPosts(postIds: string[]): void {
    const added = postIds.filter((id) => {
      const count = this.watched.get(id) ?? 0;
      this.watched.set(id, count + 1);
      return count === 0;
    });
    if (added.length > 0) this.send({ type: "subscribe", posts: added });
  }

  unwatchPosts(postIds: string[]): void {
    const removed = postIds.filter((id) => {
      const count = (this.watched.get(id) ?? 1) - 1;
      if (count > 0) this.watched.set(id, count);
      else this.watched.delete(id);
      return count <= 0;
    });
    if (removed.length > 0) this.send({ type: "unsubscribe", posts: removed });
  }

  private connect(): void {
    const token = this.auth.token();
    if (!this.running || !token) return;

    const socket = new WebSocket(`${this.url}?token=${encodeURIComponent(token)}`);
    this.socket = socket;
    socket.onopen = () => {
      this.retryMs = FIRST_RETRY_MS;
      // A new socket starts with no subscriptions.
      if (this.watched.size > 0) this.send({ type: "subscribe", posts: [...this.watched.keys()] });
    };
    socket.onmessage = (message) => this.emit(message.data);
    socket.onclose = (close) => this.reconnect(close.code === WS_CLOSE.unauthorized);
  }

  private async reconnect(unauthorized: boolean): Promise<void> {
    this.socket = null;
    if (!this.running) return;
    if (unauthorized) await this.auth.refresh();

    this.retryTimer = setTimeout(() => this.connect(), this.retryMs);
    this.retryMs = Math.min(this.retryMs * 2, MAX_RETRY_MS);
  }

  private emit(data: unknown): void {
    if (typeof data !== "string") return;
    const event = JSON.parse(data) as ServerEvent;
    for (const listener of this.listeners) listener(event);
  }
}
