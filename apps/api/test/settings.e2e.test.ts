import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FeedItem, NotificationDto, Page, UserSettings } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { eventually } from "./support/eventually.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("settings", () => {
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

  const openWithAnna = (user: ApiUser) => user.call("POST", "/conversations", { userId: anna.id });
  const update = (user: ApiUser, patch: Partial<UserSettings>) =>
    user.call<UserSettings>("PATCH", "/me/settings", patch);

  it("starts from the defaults and saves each group", async () => {
    const defaults = (await anna.call<UserSettings>("GET", "/me/settings")).body;
    expect(defaults).toMatchObject({ privateAccount: false, showOnline: true, dmAudience: "everyone", mutedWords: [] });

    const saved = (
      await update(anna, {
        privateAccount: true,
        dmAudience: "followers",
        feed: { showReplies: false, showReposts: true, showSensitive: true },
        mutedWords: ["Spoilers", "spoilers", "crypto"],
      })
    ).body;
    expect(saved).toMatchObject({
      privateAccount: true,
      dmAudience: "followers",
      feed: { showReplies: false, showReposts: true, showSensitive: true },
      mutedWords: ["spoilers", "crypto"],
    });
    expect((await anna.call<UserSettings>("GET", "/me/settings")).body).toEqual(saved);
  });

  it("hides posts with muted words from the feed, but never my own", async () => {
    await ben.call("POST", "/posts", { body: "Big SPOILERS for the finale" });
    await ben.call("POST", "/posts", { body: "Nice weather today" });
    await anna.call("POST", "/posts", { body: "No spoilers from me" });
    await update(anna, { mutedWords: ["spoilers"] });

    const feed = (await anna.call<Page<FeedItem>>("GET", "/feed?tab=for-you")).body.items.map((p) => p.body);
    expect(feed).toEqual(["No spoilers from me", "Nice weather today"]);
  });

  it("only lets the people they allow start a conversation", async () => {
    await update(anna, { dmAudience: "followers" });
    expect((await openWithAnna(ben)).status).toBe(403);
    await ben.call("POST", `/users/${anna.id}/follow`);
    expect((await openWithAnna(ben)).status).toBe(201);

    await update(anna, { dmAudience: "nobody" });
    expect((await openWithAnna(await signUp(base))).status).toBe(403);
  });

  it("skips notifications the recipient turned off", async () => {
    await update(anna, {
      notifications: { reactions: false, replies: true, follows: true, messages: true, emailDigest: false },
    });
    const post = (await anna.call<FeedItem>("POST", "/posts", { body: "Hi" })).body;
    await ben.call("PUT", `/posts/${post.id}/reaction`, { kind: "love" });
    await ben.call("POST", `/users/${anna.id}/follow`);

    await eventually(async () => {
      const types = (await anna.call<Page<NotificationDto>>("GET", "/notifications")).body.items.map((n) => n.type);
      expect(types).toEqual(["follow"]);
    });
  });
});
