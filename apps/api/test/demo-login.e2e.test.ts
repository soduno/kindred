import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { AccountDto, ProfileDto, PublicUser, Session } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registerAndActivate } from "./support/api-user.js";
import { post, request } from "./support/http.js";
import { newUser, resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("demo login", () => {
  describe("when DEMO_LOGIN is off", () => {
    let app: NestFastifyApplication;
    let base: string;

    beforeAll(async () => {
      ({ app, baseUrl: base } = await startTestApp({ DEMO_LOGIN: "false" }));
      await resetDb(app);
      await resetRateLimits(app);
      await registerAndActivate(base, newUser("demo_1"));
    });
    afterAll(() => app.close());

    it("lists no accounts and has no login route", async () => {
      const accounts = await request<PublicUser[]>("GET", `${base}/auth/demo`);
      expect(accounts.status).toBe(200);
      expect(accounts.body).toEqual([]);

      const login = await post(`${base}/auth/demo`, { handle: "demo_1" });
      expect(login.status).toBe(404);
      expect(login.cookie).toBeNull();
    });

    it("lets an account named like a demo account change its handle", async () => {
      const { body } = await post<Session>(`${base}/auth/login`, {
        handle: "demo_1",
        password: "correct horse battery",
      });
      const res = await request("PATCH", `${base}/me/account`, { token: body.accessToken, body: { handle: "demo_9" } });
      expect(res.status).toBe(200);
    });
  });

  describe("when DEMO_LOGIN is on", () => {
    let app: NestFastifyApplication;
    let base: string;

    beforeAll(async () => {
      ({ app, baseUrl: base } = await startTestApp({ DEMO_LOGIN: "true" }));
      await resetDb(app);
      await resetRateLimits(app);
      await registerAndActivate(base, { ...newUser("demo_2"), displayName: "Theo Kjær" });
      await registerAndActivate(base, { ...newUser("demo_1"), displayName: "Alma Berg" });
      await registerAndActivate(base, newUser());
    });
    beforeEach(() => resetRateLimits(app));
    afterAll(() => app.close());

    const demoLogin = (handle: string) => post<Session>(`${base}/auth/demo`, { handle });

    it("lists only the demo accounts, in order", async () => {
      const res = await request<PublicUser[]>("GET", `${base}/auth/demo`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body).toMatchObject([
        { handle: "demo_1", displayName: "Alma Berg" },
        { handle: "demo_2", displayName: "Theo Kjær" },
      ]);
    });

    it("logs in as a demo account without a password", async () => {
      const res = await demoLogin("demo_2");

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({ handle: "demo_2" });
      expect(res.cookie).toMatch(/^rt=/);

      const me = await request<ProfileDto>("GET", `${base}/me`, { token: res.body.accessToken });
      expect(me.body).toMatchObject({ handle: "demo_2" });
    });

    it("refuses any handle that isn't a demo account", async () => {
      expect((await demoLogin("u_someone")).status).toBe(400);
      expect((await post(`${base}/auth/demo`, {})).status).toBe(400);
    });

    it("keeps the handle and email of a demo account but lets the rest change", async () => {
      const { body } = await demoLogin("demo_1");
      const patch = (fields: object) =>
        request<AccountDto>("PATCH", `${base}/me/account`, { token: body.accessToken, body: fields });

      const handle = await patch({ handle: "taken_over" });
      expect(handle.status).toBe(403);
      expect(handle.body).toMatchObject({ message: "demo_account" });
      expect((await patch({ email: "guest@example.com" })).status).toBe(403);

      const bio = await patch({ bio: "Just visiting" });
      expect(bio.status).toBe(200);
      expect(bio.body).toMatchObject({ handle: "demo_1", bio: "Just visiting" });
    });

    it("answers 429 after too many demo logins from one address", async () => {
      for (let i = 0; i < 30; i++) await demoLogin("demo_1");
      expect((await demoLogin("demo_1")).status).toBe(429);
    });
  });
});
