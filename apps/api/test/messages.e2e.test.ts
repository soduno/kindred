import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { Badges, InboxItem, MessageDto, MessageReactionsDto, Page, ThreadMessageDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("direct messages", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;
  let ben: ApiUser;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  beforeEach(async () => {
    await resetDb(app);
    await resetRateLimits(app);
    anna = await signUp(base);
    ben = await signUp(base);
  });
  afterAll(() => app.close());

  const open = async (from: ApiUser, to: ApiUser) =>
    (await from.call<InboxItem>("POST", "/conversations", { userId: to.id })).body;
  const send = async (from: ApiUser, conversationId: string, body: string) =>
    (await from.call<MessageDto>("POST", `/conversations/${conversationId}/messages`, { body })).body;
  const inbox = async (user: ApiUser, folder = "general") =>
    (await user.call<Page<InboxItem>>("GET", `/conversations?folder=${folder}`)).body.items;
  const badges = async (user: ApiUser) => (await user.call<Badges>("GET", "/me/badges")).body;

  it("opening twice gives the same conversation, and the other person only sees it once there's a message", async () => {
    const first = await open(anna, ben);
    expect((await open(anna, ben)).id).toBe(first.id);
    expect(first.otherUser.id).toBe(ben.id);
    expect(await inbox(anna)).toHaveLength(1);
    expect(await inbox(ben, "requests")).toHaveLength(0);

    await send(anna, first.id, "Hi Ben");
    const [request] = await inbox(ben, "requests");
    expect(request?.lastMessage?.body).toBe("Hi Ben");
    expect(request?.unread).toBe(1);
    expect(await inbox(ben)).toHaveLength(0);
  });

  it("a request moves to general once it's answered", async () => {
    const { id } = await open(anna, ben);
    await send(anna, id, "Hi");
    await send(ben, id, "Hey!");
    expect(await inbox(ben, "requests")).toHaveLength(0);
    expect((await inbox(ben)).map((c) => c.id)).toEqual([id]);
  });

  it("messages from someone I follow skip the requests folder", async () => {
    await ben.call("POST", `/users/${anna.id}/follow`);
    const { id } = await open(anna, ben);
    await send(anna, id, "Hi");
    expect((await inbox(ben)).map((c) => c.id)).toEqual([id]);
  });

  it("unread counts follow sends and reads, and feed the badge", async () => {
    const { id } = await open(anna, ben);
    await send(anna, id, "one");
    const last = await send(anna, id, "two");
    expect((await badges(ben)).messages).toBe(2);
    expect((await badges(anna)).messages).toBe(0);

    expect((await ben.call("POST", `/conversations/${id}/read`, { messageId: last.id })).status).toBe(204);
    expect((await badges(ben)).messages).toBe(0);
    const [conversation] = await inbox(anna);
    expect(conversation?.otherReadAt).toBe(last.createdAt);
  });

  it("the thread pages newest first", async () => {
    const { id } = await open(anna, ben);
    for (const body of ["a", "b", "c"]) await send(anna, id, body);
    const page = (await ben.call<Page<MessageDto>>("GET", `/conversations/${id}/messages?limit=2`)).body;
    expect(page.items.map((m) => m.body)).toEqual(["c", "b"]);
    const rest = (
      await ben.call<Page<MessageDto>>("GET", `/conversations/${id}/messages?limit=2&cursor=${page.nextCursor}`)
    ).body;
    expect(rest.items.map((m) => m.body)).toEqual(["a"]);
    expect(rest.nextCursor).toBeNull();
  });

  it("outsiders can't read or write a conversation, and nobody can message themselves", async () => {
    const { id } = await open(anna, ben);
    const carl = await signUp(base);
    expect((await carl.call("GET", `/conversations/${id}/messages`)).status).toBe(404);
    expect((await carl.call("POST", `/conversations/${id}/messages`, { body: "hi" })).status).toBe(404);
    expect((await anna.call("POST", "/conversations", { userId: anna.id })).status).toBe(400);
    expect((await anna.call("POST", `/conversations/${id}/messages`, { body: "   " })).status).toBe(400);
  });

  it("takes one Love or Dislike per person on a message, shown in the thread", async () => {
    const { id } = await open(anna, ben);
    const message = await send(anna, id, "Pizza tonight?");
    const reaction = `/conversations/${id}/messages/${message.id}/reaction`;

    const loved = await ben.call<MessageReactionsDto>("PUT", reaction, { kind: "love" });
    expect(loved.body).toEqual({
      conversationId: id,
      messageId: message.id,
      reactions: [{ userId: ben.id, kind: "love" }],
    });

    await ben.call("PUT", reaction, { kind: "dislike" });
    await anna.call("PUT", reaction, { kind: "love" });
    const thread = (await anna.call<Page<ThreadMessageDto>>("GET", `/conversations/${id}/messages`)).body;
    expect(thread.items[0]?.reactions).toEqual([
      { userId: ben.id, kind: "dislike" },
      { userId: anna.id, kind: "love" },
    ]);

    const removed = await ben.call<MessageReactionsDto>("DELETE", reaction);
    expect(removed.body.reactions).toEqual([{ userId: anna.id, kind: "love" }]);
  });

  it("refuses other reactions, other people's conversations and messages from elsewhere", async () => {
    const { id } = await open(anna, ben);
    const message = await send(anna, id, "Hello");
    const reaction = `/conversations/${id}/messages/${message.id}/reaction`;
    const carl = await signUp(base);
    const other = await open(anna, carl);

    expect((await ben.call("PUT", reaction, { kind: "fire" })).status).toBe(400);
    expect((await carl.call("PUT", reaction, { kind: "love" })).status).toBe(404);
    const wrongConversation = `/conversations/${other.id}/messages/${message.id}/reaction`;
    expect((await anna.call("PUT", wrongConversation, { kind: "love" })).status).toBe(404);
  });
});
