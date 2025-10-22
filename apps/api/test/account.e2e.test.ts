import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { AccountDto, ProfileDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registerAndActivate } from "./support/api-user.js";
import { request } from "./support/http.js";
import { newUser, resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("account", () => {
  let app: NestFastifyApplication;
  let base: string;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
    await resetDb(app);
  });
  beforeEach(() => resetRateLimits(app));
  afterAll(() => app.close());

  async function signUp(user = newUser()) {
    const res = await registerAndActivate(base, user);
    return { user, token: res.body.accessToken };
  }

  it("needs a valid access token", async () => {
    expect((await request("GET", `${base}/me`)).status).toBe(401);
    expect((await request("GET", `${base}/me`, { token: "nope" })).status).toBe(401);
  });

  it("returns my profile and account", async () => {
    const { user, token } = await signUp();

    const me = await request<ProfileDto>("GET", `${base}/me`, { token });
    expect(me.body).toMatchObject({ handle: user.handle, displayName: user.displayName, followerCount: 0 });

    const account = await request<AccountDto>("GET", `${base}/me/account`, { token });
    expect(account.body).toEqual({
      handle: user.handle,
      displayName: user.displayName,
      email: user.email,
      bio: "",
      location: "",
      passwordChangedAt: null,
    });
  });

  it("saves the location shown on the profile, and clears it when empty", async () => {
    const { token } = await signUp();
    const patch = (location: string) =>
      request<AccountDto>("PATCH", `${base}/me/account`, { token, body: { location } });

    expect((await patch("Copenhagen")).body).toMatchObject({ location: "Copenhagen" });
    expect((await request<ProfileDto>("GET", `${base}/me`, { token })).body).toMatchObject({ location: "Copenhagen" });

    expect((await patch("")).body).toMatchObject({ location: "" });
    expect((await request<ProfileDto>("GET", `${base}/me`, { token })).body).toMatchObject({ location: null });
  });

  it("updates only the fields sent", async () => {
    const { user, token } = await signUp();

    const res = await request<AccountDto>("PATCH", `${base}/me/account`, {
      token,
      body: { displayName: "New Name", bio: "Hello there" },
    });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ displayName: "New Name", bio: "Hello there", handle: user.handle });
  });

  it("refuses a handle or email someone else has", async () => {
    const taken = newUser();
    await signUp(taken);
    const { token } = await signUp();

    const handle = await request("PATCH", `${base}/me/account`, { token, body: { handle: taken.handle } });
    expect(handle.status).toBe(409);
    expect(handle.body).toMatchObject({ message: "handle_taken" });

    const email = await request("PATCH", `${base}/me/account`, { token, body: { email: taken.email } });
    expect(email.status).toBe(409);
    expect(email.body).toMatchObject({ message: "email_taken" });
  });
});
