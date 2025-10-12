import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { MediaDto, StoryDto } from "@some/contracts";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

const photo = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: "#e8453c" } })
    .jpeg()
    .toBuffer();

describe("media uploads and photo stories", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  beforeEach(async () => {
    await resetDb(app);
    await resetRateLimits(app);
    anna = await signUp(base);
  });
  afterAll(() => app.close());

  const upload = (user: ApiUser, data: Buffer, type = "image/jpeg") => {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(data)], { type }), "photo.jpg");
    return fetch(`${base}/media`, { method: "POST", headers: { authorization: `Bearer ${user.token}` }, body: form });
  };

  it("stores a large photo shrunk to fit a phone screen, as WebP", async () => {
    const res = await upload(anna, await photo(3000, 4000));
    expect(res.status).toBe(201);
    const media = (await res.json()) as MediaDto;
    expect(media).toMatchObject({ width: 1080, height: 1440 });

    const file = await fetch(`${base}/media/${media.id}.webp`);
    expect(file.headers.get("content-type")).toBe("image/webp");
    expect((await sharp(Buffer.from(await file.arrayBuffer())).metadata()).width).toBe(1080);
  });

  it("refuses files that aren't images", async () => {
    expect((await upload(anna, Buffer.from("not an image"), "text/plain")).status).toBe(400);
    expect((await upload(anna, Buffer.from("not an image"))).status).toBe(400);
  });

  it("posts a photo story without a caption, only with my own upload", async () => {
    const media = (await (await upload(anna, await photo(800, 600))).json()) as MediaDto;
    const story = await anna.call<StoryDto>("POST", "/stories", {
      mediaId: media.id,
      background: "night",
      font: "bold",
      audience: "public",
    });
    expect(story.status).toBe(201);
    expect(story.body.photoUrl).toContain(`${media.id}.webp`);

    const ben = await signUp(base);
    const stolen = await ben.call("POST", "/stories", {
      mediaId: media.id,
      background: "night",
      font: "bold",
      audience: "public",
    });
    expect(stolen.status).toBe(400);
  });
});
