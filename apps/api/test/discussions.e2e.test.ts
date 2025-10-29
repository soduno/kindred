import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { CommunityDto, DiscussionDto, FeedItem, Page } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("discussions and communities", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;
  let ben: ApiUser;
  let backend: CommunityDto;
  let photography: CommunityDto;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  beforeEach(async () => {
    await resetDb(app);
    await resetRateLimits(app);
    anna = await signUp(base);
    ben = await signUp(base);
    const all = (await anna.call<CommunityDto[]>("GET", "/communities")).body;
    backend = all.find((c) => c.slug === "backend-builders") as CommunityDto;
    photography = all.find((c) => c.slug === "nordic-light") as CommunityDto;
  });
  afterAll(() => app.close());

  const start = async (user: ApiUser, community: CommunityDto, title: string) =>
    (
      await user.call<FeedItem>("POST", "/discussions", {
        communityId: community.id,
        title,
        body: `${title}, thoughts?`,
      })
    ).body;
  const titles = async (user: ApiUser, query: string) =>
    (await user.call<Page<DiscussionDto>>("GET", `/discussions?${query}`)).body.items.map((d) => d.title);

  it("joins and leaves, keeping the member count", async () => {
    await anna.call("PUT", `/communities/${backend.id}/membership`);
    await anna.call("PUT", `/communities/${backend.id}/membership`);
    await ben.call("PUT", `/communities/${backend.id}/membership`);
    const mine = (await anna.call<CommunityDto[]>("GET", "/communities/mine")).body;
    expect(mine).toEqual([expect.objectContaining({ id: backend.id, joined: true, memberCount: 2 })]);

    await ben.call("DELETE", `/communities/${backend.id}/membership`);
    const all = (await ben.call<CommunityDto[]>("GET", "/communities")).body;
    expect(all.find((c) => c.id === backend.id)).toMatchObject({ joined: false, memberCount: 1 });
  });

  it("starts discussions that stay out of the home feed, filtered by tab and topic", async () => {
    const postgres = await start(anna, backend, "Postgres 17 in production");
    await start(ben, photography, "Best lens for winter light");

    expect(postgres.title).toBe("Postgres 17 in production");
    expect(await titles(anna, "tab=new")).toEqual(["Best lens for winter light", "Postgres 17 in production"]);
    expect(await titles(anna, "tab=new&topic=dev")).toEqual(["Postgres 17 in production"]);
    expect(await titles(anna, "tab=joined")).toEqual(["Postgres 17 in production"]);
    expect((await anna.call<Page<FeedItem>>("GET", "/feed?tab=for-you")).body.items).toEqual([]);
  });

  it("lists one community's discussions, with its slug and my own vote", async () => {
    const postgres = await start(anna, backend, "Postgres 17 in production");
    await start(anna, photography, "Best lens for winter light");
    await ben.call("PUT", `/posts/${postgres.id}/reaction`, { kind: "fire" });

    const page = (await ben.call<Page<DiscussionDto>>("GET", `/discussions?tab=new&community=${backend.id}`)).body;
    expect(page.items).toEqual([
      expect.objectContaining({
        id: postgres.id,
        community: { id: backend.id, slug: "backend-builders", name: backend.name },
        voteCount: 1,
        myReaction: "fire",
      }),
    ]);
    const annasView = (await anna.call<Page<DiscussionDto>>("GET", `/discussions?tab=new&community=${backend.id}`))
      .body;
    expect(annasView.items[0]).toMatchObject({ myReaction: null });
  });

  it("starts a community with its founder as the first member, one per name", async () => {
    const res = await anna.call<CommunityDto>("POST", "/communities", {
      name: "Århus Bike Fixers",
      topic: "local",
      description: "Fixing bikes together.",
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ slug: "arhus-bike-fixers", joined: true, memberCount: 1, unread: 0 });

    const mine = (await anna.call<CommunityDto[]>("GET", "/communities/mine")).body;
    expect(mine.map((c) => c.slug)).toEqual(["arhus-bike-fixers"]);
    expect((await ben.call("POST", "/communities", { name: "århus bike fixers", topic: "local" })).status).toBe(409);
    expect((await ben.call("POST", "/communities", { name: "!!!", topic: "local" })).status).toBe(400);
    expect((await ben.call("POST", "/communities", { name: "Ok name", topic: "cooking" })).status).toBe(400);
  });

  it("ranks trending by votes and replies, and counts what's new since I last looked", async () => {
    const quiet = await start(anna, backend, "A quiet question");
    const busy = await start(anna, backend, "A busy question");
    await ben.call("POST", "/posts", { body: "Me too", replyToId: busy.id });
    await ben.call("PUT", `/posts/${busy.id}/reaction`, { kind: "love" });
    expect(await titles(ben, "tab=trending")).toEqual(["A busy question", "A quiet question"]);
    const [first] = (await ben.call<Page<DiscussionDto>>("GET", "/discussions?tab=trending")).body.items;
    expect(first).toMatchObject({ voteCount: 1, replyCount: 1, lastReplyAt: expect.any(String) });
    expect(quiet.id).not.toBe(busy.id);

    await ben.call("PUT", `/communities/${backend.id}/membership`);
    await start(anna, backend, "Something new");
    const unread = async () => (await ben.call<CommunityDto[]>("GET", "/communities/mine")).body[0]?.unread;
    expect(await unread()).toBe(1);
    await ben.call("POST", "/communities/mine/read");
    expect(await unread()).toBe(0);
  });
});
