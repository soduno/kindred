import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { RegisterResult, Session, SessionDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registerAndActivate } from "./support/api-user.js";
import { post, request } from "./support/http.js";
import { mailedToken, mailsTo } from "./support/mailbox.js";
import { newUser, resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("auth", () => {
  let app: NestFastifyApplication;
  let base: string;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
    await resetDb(app);
  });
  beforeEach(() => resetRateLimits(app));
  afterAll(() => app.close());

  const register = (user: object = newUser()) => post<RegisterResult>(`${base}/auth/register`, user);
  const activate = (token: string) => post<Session>(`${base}/auth/activate`, { token });
  const requestActivation = (email: string) => post(`${base}/auth/activation`, { email });
  const login = (handle: string, password = "correct horse battery") =>
    post<Session>(`${base}/auth/login`, { handle, password });

  describe("register", () => {
    it("creates the account without a session and emails an activation link", async () => {
      const user = newUser();
      const res = await register(user);

      expect(res.status).toBe(201);
      expect(res.body).toEqual({ email: user.email });
      expect(res.cookie).toBeNull();
      expect(await mailedToken(user.email, "/activate")).toBeTypeOf("string");
    });

    it("rejects invalid input", async () => {
      const res = await register({ handle: "x", displayName: "", email: "not-an-email", password: "1" });
      expect(res.status).toBe(400);
    });

    it("rejects a taken handle or email, ignoring case", async () => {
      const user = newUser();
      await register(user);

      const sameHandle = await register({ ...newUser(), handle: user.handle.toUpperCase() });
      expect(sameHandle.status).toBe(409);
      expect(sameHandle.body).toMatchObject({ message: "handle_taken" });

      const sameEmail = await register({ ...newUser(), email: user.email.toUpperCase() });
      expect(sameEmail.status).toBe(409);
      expect(sameEmail.body).toMatchObject({ message: "email_taken" });
    });

    it("stores the country", async () => {
      expect((await register({ ...newUser(), country: "DK" })).status).toBe(201);
      expect((await register({ ...newUser(), country: "dk" })).status).toBe(400);
    });
  });

  describe("activation", () => {
    it("can't log in until the emailed link is opened, which logs in", async () => {
      const user = newUser();
      await register(user);

      const early = await login(user.handle);
      expect(early.status).toBe(403);
      expect(early.body).toMatchObject({ message: "account_not_activated" });

      const res = await activate(await mailedToken(user.email, "/activate"));
      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ user: { handle: user.handle } });
      expect(res.body).not.toHaveProperty("refreshToken");
      expect(res.cookie).toMatch(/^rt=/);
      expect((await login(user.handle)).status).toBe(200);
    });

    it("says wrong password, not 'not activated', when the password is wrong", async () => {
      const user = newUser();
      await register(user);
      expect((await login(user.handle, "wrong password!")).status).toBe(401);
    });

    it("accepts a link once, and only the newest one", async () => {
      const user = newUser();
      await register(user);
      const first = await mailedToken(user.email, "/activate");

      expect((await requestActivation(user.email)).status).toBe(204);
      const newer = await mailedToken(user.email, "/activate", first);

      expect((await activate(first)).status).toBe(400);
      expect((await activate(newer)).status).toBe(200);
      const again = await activate(newer);
      expect(again.status).toBe(400);
      expect(again.body).toMatchObject({ message: "invalid_activation_token" });
    });

    it("sends no new link to an unknown or already active address, but answers the same", async () => {
      const active = await registerAndActivate(base);
      const activeEmail = `${active.body.user.handle}@example.com`;
      const before = mailsTo(activeEmail).length;

      expect((await requestActivation("nobody@example.com")).status).toBe(204);
      expect((await requestActivation(activeEmail)).status).toBe(204);
      await new Promise((resolve) => setTimeout(resolve, 200));

      expect(mailsTo("nobody@example.com")).toHaveLength(0);
      expect(mailsTo(activeEmail)).toHaveLength(before);
    });

    it("rejects made-up tokens", async () => {
      expect((await activate("not-a-real-token")).status).toBe(400);
    });
  });

  describe("login", () => {
    it("accepts the username or the email, with the right password only", async () => {
      const user = newUser();
      await registerAndActivate(base, user);

      expect((await login(user.handle)).status).toBe(200);
      expect((await login(user.email.toUpperCase())).status).toBe(200);
      expect((await login(user.handle, "wrong password!")).status).toBe(401);
      expect((await login("nobody_here")).status).toBe(401);
    });

    it("blocks an account after too many wrong passwords from one IP", async () => {
      const user = newUser();
      await registerAndActivate(base, user);

      for (let i = 0; i < 10; i++) await login(user.handle, "wrong password!");

      expect((await login(user.handle)).status).toBe(429);
    });
  });

  describe("refresh and logout", () => {
    it("rotates refresh tokens and revokes the family when a spent token is replayed", async () => {
      const first = await registerAndActivate(base);
      const second = await post<Session>(`${base}/auth/refresh`, undefined, first.cookie!);
      expect(second.status).toBe(200);
      expect(second.cookie).not.toBe(first.cookie);

      // Replaying the spent token is treated as theft…
      expect((await post(`${base}/auth/refresh`, undefined, first.cookie!)).status).toBe(401);
      // …so the legitimate newer token is dead too.
      expect((await post(`${base}/auth/refresh`, undefined, second.cookie!)).status).toBe(401);
    });

    it("logout revokes the refresh token", async () => {
      const session = await registerAndActivate(base);
      expect((await post(`${base}/auth/logout`, undefined, session.cookie!)).status).toBe(204);
      expect((await post(`${base}/auth/refresh`, undefined, session.cookie!)).status).toBe(401);
    });
  });

  describe("change password", () => {
    it("needs the current password, then logs out every other session", async () => {
      const user = newUser();
      const here = await registerAndActivate(base, user);
      const elsewhere = await login(user.handle);
      const change = (currentPassword: string) =>
        request("POST", `${base}/auth/password`, {
          token: here.body.accessToken,
          body: { currentPassword, newPassword: "a brand new passphrase" },
        });

      expect((await change("wrong password!")).status).toBe(401);
      expect((await change(user.password)).status).toBe(204);

      expect((await post(`${base}/auth/refresh`, undefined, elsewhere.cookie!)).status).toBe(401);
      expect((await post(`${base}/auth/refresh`, undefined, here.cookie!)).status).toBe(200);
      expect((await login(user.handle, "a brand new passphrase")).status).toBe(200);
    });
  });

  describe("sessions", () => {
    it("lists my devices and can log one out", async () => {
      const user = newUser();
      const laptop = await registerAndActivate(
        base,
        user,
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0 Safari/537.36",
      );
      const phone = await request<Session>("POST", `${base}/auth/login`, {
        body: { handle: user.handle, password: user.password },
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile/15E148 Safari/604.1",
      });

      const list = await request<SessionDto[]>("GET", `${base}/me/sessions`, { token: laptop.body.accessToken });
      expect(list.body.map((s) => [s.device, s.current])).toEqual([
        ["Safari on iPhone", false],
        ["Chrome on Windows", true],
      ]);

      const phoneSession = list.body.find((s) => !s.current)!;
      const end = await request("DELETE", `${base}/me/sessions/${phoneSession.id}`, { token: laptop.body.accessToken });
      expect(end.status).toBe(204);
      expect((await post(`${base}/auth/refresh`, undefined, phone.cookie!)).status).toBe(401);
    });

    it("can't end someone else's session", async () => {
      const mine = await registerAndActivate(base);
      const theirs = await registerAndActivate(base);
      const theirSessions = await request<SessionDto[]>("GET", `${base}/me/sessions`, {
        token: theirs.body.accessToken,
      });

      const res = await request("DELETE", `${base}/me/sessions/${theirSessions.body[0]!.id}`, {
        token: mine.body.accessToken,
      });
      expect(res.status).toBe(404);
    });
  });
});
