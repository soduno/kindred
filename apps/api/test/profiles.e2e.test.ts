import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { PublicProfileDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaService } from "../src/infra/prisma.service.js";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("public profiles", () => {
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

  const profileOf = async (viewer: ApiUser, handle: string) =>
    (await viewer.call<PublicProfileDto>("GET", `/users/by-handle/${handle}`)).body;

  it("finds people by handle, in any letter case, and says how we stand", async () => {
    expect((await profileOf(ben, anna.handle.toUpperCase())).relationship).toBe("none");
    await ben.call("POST", `/users/${anna.id}/follow`);
    expect(await profileOf(ben, anna.handle)).toMatchObject({ relationship: "following", followerCount: 1 });
    expect(await profileOf(anna, ben.handle)).toMatchObject({ relationship: "none", followsYou: true });
    expect((await profileOf(anna, anna.handle)).relationship).toBe("me");
  });

  it("locks a private account until the follow request is accepted", async () => {
    await app.get(PrismaService).user.update({ where: { id: anna.id }, data: { isPrivate: true } });
    await ben.call("POST", `/users/${anna.id}/follow`);
    expect(await profileOf(ben, anna.handle)).toMatchObject({ relationship: "requested", locked: true });

    await anna.call("POST", `/me/follow-requests/${ben.id}/accept`);
    expect(await profileOf(ben, anna.handle)).toMatchObject({ relationship: "following", locked: false });
  });

  it("answers 404 for unknown handles", async () => {
    expect((await ben.call("GET", "/users/by-handle/nobody_here")).status).toBe(404);
  });
});
