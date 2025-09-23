import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { ConnectionCounts, ConnectionDto, Page, ProfileDto, SuggestionDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaService } from "../src/infra/prisma.service.js";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("follows and connections", () => {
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

  const profile = async (user: ApiUser) => (await user.call<ProfileDto>("GET", "/me")).body;

  it("follow and unfollow keep both counters right, and repeating changes nothing", async () => {
    expect((await anna.call("POST", `/users/${ben.id}/follow`)).status).toBe(204);
    await anna.call("POST", `/users/${ben.id}/follow`);

    expect((await profile(anna)).followingCount).toBe(1);
    expect((await profile(ben)).followerCount).toBe(1);

    const followers = await ben.call<Page<ConnectionDto>>("GET", "/me/connections?tab=followers");
    expect(followers.body.items).toEqual([
      expect.objectContaining({ user: expect.objectContaining({ id: anna.id }), followsMe: true, following: false }),
    ]);

    await anna.call("DELETE", `/users/${ben.id}/follow`);
    await anna.call("DELETE", `/users/${ben.id}/follow`);
    expect((await profile(anna)).followingCount).toBe(0);
    expect((await profile(ben)).followerCount).toBe(0);
  });

  it("can't follow yourself", async () => {
    expect((await anna.call("POST", `/users/${anna.id}/follow`)).status).toBe(400);
  });

  it("a private account gets a request it can accept", async () => {
    await app.get(PrismaService).user.update({ where: { id: ben.id }, data: { isPrivate: true } });

    await anna.call("POST", `/users/${ben.id}/follow`);
    expect((await profile(ben)).followerCount).toBe(0);
    expect((await ben.call<ConnectionCounts>("GET", "/me/connections/counts")).body.requests).toBe(1);

    const requests = await ben.call<Page<ConnectionDto>>("GET", "/me/connections?tab=requests");
    expect(requests.body.items[0]?.requestedAt).toBeTypeOf("string");

    expect((await ben.call("POST", `/me/follow-requests/${anna.id}/accept`)).status).toBe(204);
    expect((await ben.call("POST", `/me/follow-requests/${anna.id}/accept`)).status).toBe(404);
    expect((await ben.call<ConnectionCounts>("GET", "/me/connections/counts")).body).toEqual({
      followers: 1,
      following: 0,
      requests: 0,
    });
  });

  it("suggests friends of friends first, and never people I already follow", async () => {
    const cleo = await signUp(base);
    await anna.call("POST", `/users/${ben.id}/follow`);
    await ben.call("POST", `/users/${cleo.id}/follow`);

    const suggestions = await anna.call<SuggestionDto[]>("GET", "/users/suggestions");
    expect(suggestions.body[0]).toMatchObject({ user: { id: cleo.id }, mutualCount: 1 });
    expect(suggestions.body.some((s) => s.user.id === ben.id || s.user.id === anna.id)).toBe(false);
  });

  it("searches connections by name or handle, treating % and _ literally", async () => {
    await anna.call("POST", `/users/${ben.id}/follow`);

    const hit = await anna.call<Page<ConnectionDto>>(
      "GET",
      `/me/connections?tab=following&q=${ben.handle.slice(2, 6)}`,
    );
    expect(hit.body.items).toHaveLength(1);

    const literal = await anna.call<Page<ConnectionDto>>("GET", "/me/connections?tab=following&q=%25");
    expect(literal.body.items).toHaveLength(0);
  });
});
