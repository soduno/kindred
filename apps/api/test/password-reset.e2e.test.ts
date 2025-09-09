import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { registerAndActivate } from "./support/api-user.js";
import { post } from "./support/http.js";
import { mailedToken, mailsTo } from "./support/mailbox.js";
import { newUser, resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("password reset", () => {
  let app: NestFastifyApplication;
  let base: string;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
    await resetDb(app);
  });
  beforeEach(() => resetRateLimits(app));
  afterAll(() => app.close());

  const requestReset = (email: string) => post(`${base}/auth/password-reset`, { email });
  const confirm = (token: string, password = "a brand new passphrase") =>
    post(`${base}/auth/password-reset/confirm`, { token, password });
  const login = (handle: string, password: string) => post(`${base}/auth/login`, { handle, password });

  it("emails a link that sets a new password and logs out every session", async () => {
    const user = newUser();
    const session = await registerAndActivate(base, user);

    expect((await requestReset(user.email)).status).toBe(204);
    const token = await mailedToken(user.email, "/reset-password");

    expect((await confirm(token)).status).toBe(204);
    expect((await post(`${base}/auth/refresh`, undefined, session.cookie!)).status).toBe(401);
    expect((await login(user.handle, user.password)).status).toBe(401);
    expect((await login(user.handle, "a brand new passphrase")).status).toBe(200);
  });

  it("activates an account that hadn't been activated yet", async () => {
    const user = newUser();
    await post(`${base}/auth/register`, user);

    await requestReset(user.email);
    expect((await confirm(await mailedToken(user.email, "/reset-password"))).status).toBe(204);
    expect((await login(user.handle, "a brand new passphrase")).status).toBe(200);
  });

  it("answers the same for an unknown email, and sends nothing", async () => {
    expect((await requestReset("nobody@example.com")).status).toBe(204);
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(mailsTo("nobody@example.com")).toHaveLength(0);
  });

  it("only accepts a token once, and only the newest one", async () => {
    const user = newUser();
    await registerAndActivate(base, user);

    await requestReset(user.email);
    const older = await mailedToken(user.email, "/reset-password");
    await requestReset(user.email);
    const newer = await mailedToken(user.email, "/reset-password", older);

    expect((await confirm(older)).status).toBe(400);
    expect((await confirm(newer)).status).toBe(204);
    expect((await confirm(newer)).status).toBe(400);
  });

  it("rejects made-up tokens", async () => {
    const res = await confirm("not-a-real-token");
    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({ message: "invalid_reset_token" });
  });
});
