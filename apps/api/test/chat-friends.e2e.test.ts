import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { ChatFriendDto, InboxItem, ServerEvent } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { WebSocket } from "ws";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

/** Resolves with the first event of `type` the socket receives. */
function waitFor<T extends ServerEvent["type"]>(ws: WebSocket, type: T): Promise<Extract<ServerEvent, { type: T }>> {
  return new Promise((resolve) => {
    const onMessage = (data: Buffer) => {
      const event = JSON.parse(data.toString()) as ServerEvent;
      if (event.type !== type) return;
      ws.off("message", onMessage);
      resolve(event as Extract<ServerEvent, { type: T }>);
    };
    ws.on("message", onMessage);
  });
}

describe("quick chat: friends, presence and typing", () => {
  let app: NestFastifyApplication;
  let base: string;
  let wsUrl: string;
  let anna: ApiUser;
  let ben: ApiUser;
  const sockets: WebSocket[] = [];

  const connect = async (user: ApiUser) => {
    const ws = new WebSocket(`${wsUrl}?token=${user.token}`);
    sockets.push(ws);
    await waitFor(ws, "ready");
    return ws;
  };
  const friendsOf = async (user: ApiUser) => (await user.call<ChatFriendDto[]>("GET", "/me/chat-friends")).body;

  beforeAll(async () => {
    ({ app, baseUrl: base, wsUrl } = await startTestApp());
  });
  beforeEach(async () => {
    for (const ws of sockets.splice(0)) ws.close();
    await resetDb(app);
    await resetRateLimits(app);
    anna = await signUp(base);
    ben = await signUp(base);
  });
  afterAll(async () => {
    for (const ws of sockets) ws.close();
    await app.close();
  });

  it("lists people I follow and people who follow me, with our conversation", async () => {
    const carl = await signUp(base);
    await signUp(base); // a stranger: not listed
    await anna.call("POST", `/users/${ben.id}/follow`);
    await carl.call("POST", `/users/${anna.id}/follow`);
    const { id } = (await ben.call<InboxItem>("POST", "/conversations", { userId: anna.id })).body;
    await ben.call("POST", `/conversations/${id}/messages`, { body: "Hey Anna" });

    const friends = await friendsOf(anna);
    expect(friends.map((f) => f.user.id).sort()).toEqual([ben.id, carl.id].sort());
    expect(friends[0]).toMatchObject({ user: { id: ben.id }, conversationId: id, unread: 1 });
    expect(friends[0]?.lastMessage?.body).toBe("Hey Anna");
    expect(friends[1]).toMatchObject({ user: { id: carl.id }, conversationId: null, unread: 0 });
  });

  it("shows who's online and tells friends when that changes", async () => {
    await anna.call("POST", `/users/${ben.id}/follow`);
    const annaSocket = await connect(anna);
    expect((await friendsOf(anna))[0]?.online).toBe(false);

    const cameOnline = waitFor(annaSocket, "presence");
    const benSocket = await connect(ben);
    expect(await cameOnline).toMatchObject({ userId: ben.id, online: true });
    expect((await friendsOf(anna))[0]?.online).toBe(true);

    const wentOffline = waitFor(annaSocket, "presence");
    benSocket.close();
    const offline = await wentOffline;
    expect(offline).toMatchObject({ userId: ben.id, online: false });
    expect(offline.lastSeenAt).not.toBeNull();
    expect((await friendsOf(anna))[0]).toMatchObject({ online: false, lastSeenAt: offline.lastSeenAt });
  });

  it("relays typing to the other person in the conversation only", async () => {
    const { id } = (await anna.call<InboxItem>("POST", "/conversations", { userId: ben.id })).body;
    const annaSocket = await connect(anna);
    const benSocket = await connect(ben);

    const typing = waitFor(benSocket, "typing");
    annaSocket.send(JSON.stringify({ type: "typing", conversationId: id }));
    expect(await typing).toEqual({ type: "typing", conversationId: id, userId: anna.id });
  });
});
