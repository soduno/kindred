import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { channels, type FeedItem, type ServerEvent, type Session, WS_CLOSE } from "@some/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { WebSocket } from "ws";
import { EventBus } from "../src/realtime/event-bus.service.js";
import { type ApiUser, registerAndActivate, signUp } from "./support/api-user.js";
import { eventually } from "./support/eventually.js";
import { resetRateLimits, startTestApp } from "./support/test-app.js";

interface Listener {
  ws: WebSocket;
  events: ServerEvent[];
}

function nextEvent(ws: WebSocket): Promise<ServerEvent> {
  return new Promise((resolve) => ws.once("message", (d) => resolve(JSON.parse(d.toString()) as ServerEvent)));
}

/** Opens a socket as `user` and collects everything it receives, from the server's `ready` on. */
async function listen(wsUrl: string, user: ApiUser): Promise<Listener> {
  const ws = new WebSocket(`${wsUrl}?token=${user.token}`);
  const events: ServerEvent[] = [];
  ws.on("message", (data) => events.push(JSON.parse(data.toString()) as ServerEvent));
  await eventually(async () => expect(events).toContainEqual({ type: "ready", userId: user.id }));
  return { ws, events };
}

function postsCreated(listener: Listener): ServerEvent[] {
  return listener.events.filter((event) => event.type === "post.created");
}

describe("realtime gateway", () => {
  let app: NestFastifyApplication;
  let base: string;
  let wsUrl: string;
  let session: Session;

  beforeAll(async () => {
    ({ app, baseUrl: base, wsUrl } = await startTestApp());
    await resetRateLimits(app);
    session = (await registerAndActivate(base)).body;
  });
  afterAll(() => app.close());

  it("closes unauthenticated sockets with 4401", async () => {
    const ws = new WebSocket(`${wsUrl}?token=nope`);
    const code = await new Promise<number>((r) => ws.on("close", (c) => r(c)));
    expect(code).toBe(WS_CLOSE.unauthorized);
  });

  it("delivers user-channel and subscribed post-channel events through Redis", async () => {
    const ws = new WebSocket(`${wsUrl}?token=${session.accessToken}`);
    expect(await nextEvent(ws)).toEqual({ type: "ready", userId: session.user.id });

    const bus = app.get(EventBus);
    const postId = "01900000-0000-7000-8000-000000000001";
    ws.send(JSON.stringify({ type: "subscribe", posts: [postId] }));
    await new Promise((r) => setTimeout(r, 100)); // let SSUBSCRIBE land

    const live = nextEvent(ws);
    await bus.publish(channels.post(postId), {
      type: "reaction.updated",
      postId,
      reactionTotal: 3,
      reactions: { fire: 2, love: 1 },
    });
    expect(await live).toMatchObject({ type: "reaction.updated", postId, reactionTotal: 3 });

    const badge = nextEvent(ws);
    await bus.publish(channels.user(session.user.id), { type: "badges", badges: { notifications: 1 } });
    expect(await badge).toEqual({ type: "badges", badges: { notifications: 1 } });

    const before = bus.channelCount;
    ws.close();
    await new Promise((r) => setTimeout(r, 100));
    expect(bus.channelCount).toBe(before - 2); // user + post channel released
  });

  it("announces a new post to its author and their followers, but not replies or to strangers", async () => {
    const anna = await signUp(base);
    const ben = await signUp(base);
    const carl = await signUp(base);
    await ben.call("POST", `/users/${anna.id}/follow`);

    const annaLive = await listen(wsUrl, anna);
    const benLive = await listen(wsUrl, ben);
    const carlLive = await listen(wsUrl, carl);

    const first = (await anna.call<FeedItem>("POST", "/posts", { body: "Live from Kindred" })).body;
    const announced = { type: "post.created", postId: first.id, authorId: anna.id };
    await eventually(async () => {
      expect(postsCreated(annaLive)).toEqual([announced]);
      expect(postsCreated(benLive)).toEqual([announced]);
    });

    await ben.call("POST", "/posts", { body: "Nice one", replyToId: first.id });
    const second = (await anna.call<FeedItem>("POST", "/posts", { body: "Second" })).body;

    // The reply went out before the second post, so once that has arrived a reply would have too.
    const both = [announced, { ...announced, postId: second.id }];
    await eventually(async () => {
      expect(postsCreated(annaLive)).toEqual(both);
      expect(postsCreated(benLive)).toEqual(both);
    });
    expect(postsCreated(carlLive)).toEqual([]);

    for (const listener of [annaLive, benLive, carlLive]) listener.ws.close();
  });
});
