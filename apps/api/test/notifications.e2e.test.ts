import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { Badges, FeedItem, NotificationDto, Page } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { eventually } from "./support/eventually.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("notifications", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;
  let ben: ApiUser;
  let cleo: ApiUser;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  beforeEach(async () => {
    await resetDb(app);
    await resetRateLimits(app);
    [anna, ben, cleo] = [await signUp(base), await signUp(base), await signUp(base)];
  });
  afterAll(() => app.close());

  const notificationsOf = async (user: ApiUser, filter = "all") =>
    (await user.call<Page<NotificationDto>>("GET", `/notifications?filter=${filter}`)).body.items;
  const post = async (user: ApiUser, body: string, replyToId?: string) =>
    (await user.call<FeedItem>("POST", "/posts", { body, replyToId })).body;

  it("groups reactions to a post: newest people first, each person counted once", async () => {
    const mine = await post(anna, "Hello world");
    await ben.call("PUT", `/posts/${mine.id}/reaction`, { kind: "love" });
    await ben.call("PUT", `/posts/${mine.id}/reaction`, { kind: "love" });
    await cleo.call("PUT", `/posts/${mine.id}/reaction`, { kind: "love" });

    const [reaction] = await eventually(async () => {
      const list = await notificationsOf(anna);
      expect(list[0]?.actorCount).toBe(2);
      return list;
    });
    expect(reaction).toMatchObject({ type: "reaction", postId: mine.id, reactionKind: "love", read: false });
    expect(reaction?.actors.map((a) => a.id)).toEqual([cleo.id, ben.id]);
    expect(reaction?.excerpt).toBe("Hello world");
  });

  it("tells you about replies, mentions and new followers, filtered by tab", async () => {
    const mine = await post(anna, "Question for you all");
    await post(ben, `Good one, @${cleo.handle} should see this`, mine.id);
    await cleo.call("POST", `/users/${anna.id}/follow`);

    await eventually(async () => {
      expect((await notificationsOf(anna)).map((n) => n.type).sort()).toEqual(["follow", "reply"]);
      expect((await notificationsOf(cleo, "mentions")).map((n) => n.type)).toEqual(["mention"]);
    });
    expect((await notificationsOf(anna, "follows"))[0]).toMatchObject({ type: "follow", followingBack: false });
  });

  it("never notifies you about yourself", async () => {
    const mine = await post(anna, `Talking to myself @${anna.handle}`);
    await anna.call("PUT", `/posts/${mine.id}/reaction`, { kind: "haha" });
    await ben.call("POST", `/users/${anna.id}/follow`);
    await eventually(async () => expect(await notificationsOf(anna)).toHaveLength(1));
    expect((await notificationsOf(anna))[0]?.type).toBe("follow");
  });

  it("marks all read and clears the badge; new activity starts a new group", async () => {
    const mine = await post(anna, "Hi");
    await ben.call("PUT", `/posts/${mine.id}/reaction`, { kind: "wow" });
    await eventually(async () => expect((await anna.call<Badges>("GET", "/me/badges")).body.notifications).toBe(1));

    expect((await anna.call("POST", "/notifications/read-all")).status).toBe(204);
    expect((await anna.call<Badges>("GET", "/me/badges")).body.notifications).toBe(0);

    await cleo.call("PUT", `/posts/${mine.id}/reaction`, { kind: "wow" });
    await eventually(async () => expect(await notificationsOf(anna)).toHaveLength(2));
    const [fresh, old] = await notificationsOf(anna);
    expect(fresh).toMatchObject({ read: false, actorCount: 1 });
    expect(old?.read).toBe(true);
  });
});
