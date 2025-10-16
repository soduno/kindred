import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FeedItem, NotificationDto, Page, PublicProfileDto, WallPostResult, WallSettings } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { eventually } from "./support/eventually.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("wall settings and writing on walls", () => {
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

  const setWall = (patch: Partial<WallSettings>) => anna.call<WallSettings>("PATCH", "/me/wall-settings", patch);
  const write = (body = "Happy birthday!") => ben.call<WallPostResult>("POST", `/users/${anna.id}/wall`, { body });
  const wallOf = async (viewer: ApiUser) =>
    (await viewer.call<Page<FeedItem>>("GET", `/users/${anna.id}/wall`)).body.items.map((p) => p.body);

  it("starts with followers only, without review, and saves changes", async () => {
    expect((await anna.call<WallSettings>("GET", "/me/wall-settings")).body).toEqual({
      audience: "followers",
      reviewFirst: false,
      showReposts: true,
      showTagged: true,
    });
    expect((await setWall({ audience: "friends", showTagged: false })).body).toMatchObject({
      audience: "friends",
      showTagged: false,
    });
  });

  it("follows the audience: followers, friends, and only me", async () => {
    expect((await write()).status).toBe(403);
    await ben.call("POST", `/users/${anna.id}/follow`);
    expect((await write()).status).toBe(201);

    await setWall({ audience: "friends" });
    expect((await write()).status).toBe(403);
    await anna.call("POST", `/users/${ben.id}/follow`);
    expect((await write()).status).toBe(201);

    await setWall({ audience: "me" });
    expect((await write()).status).toBe(403);
    const profile = (await ben.call<PublicProfileDto>("GET", `/users/by-handle/${anna.handle}`)).body;
    expect(profile.canPostOnWall).toBe(false);
  });

  it("holds posts for review, notifies the owner, and lets them through when review is turned off", async () => {
    await setWall({ audience: "everyone", reviewFirst: true });
    const sent = (await write("Wait for me")).body;
    expect(sent.pending).toBe(true);
    expect(await wallOf(ben)).toEqual([]);
    expect((await anna.call<FeedItem[]>("GET", "/me/wall/pending")).body.map((p) => p.id)).toEqual([sent.post.id]);

    await eventually(async () => {
      const [n] = (await anna.call<Page<NotificationDto>>("GET", "/notifications")).body.items;
      expect(n).toMatchObject({ type: "wall_post", postId: sent.post.id });
    });

    await setWall({ reviewFirst: false });
    expect(await wallOf(ben)).toEqual(["Wait for me"]);
  });
});
