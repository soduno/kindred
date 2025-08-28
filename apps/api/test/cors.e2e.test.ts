import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AppConfig } from "../src/config/app.config.js";
import { startTestApp } from "./support/test-app.js";

describe("CORS", () => {
  let app: NestFastifyApplication;
  let base: string;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  afterAll(() => app.close());

  it.each(["PUT", "PATCH", "DELETE"])("lets the web app send %s", async (method) => {
    const origin = app.get(AppConfig).webOrigin;
    const res = await fetch(`${base}/posts/any/reaction`, {
      method: "OPTIONS",
      headers: { origin, "access-control-request-method": method },
    });
    expect(res.headers.get("access-control-allow-methods")).toContain(method);
  });
});
