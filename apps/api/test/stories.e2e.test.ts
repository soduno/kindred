import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { InboxItem, MyStoryDto, Page, PublicUser, StoryDto, StoryGroupDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PrismaService } from "../src/infra/prisma.service.js";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

const textStory = { body: "Coffee at Torvehallerne?", background: "tomato", font: "bold", audience: "followers" };

describe("stories", () => {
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

  const post = async (user: ApiUser, story: object = textStory) =>
    (await user.call<StoryDto>("POST", "/stories", story)).body;
  const feed = async (user: ApiUser) => (await user.call<StoryGroupDto[]>("GET", "/stories")).body;

  it("shows my stories and those of people I follow, grouped and oldest first", async () => {
    const first = await post(anna);
    const second = await post(anna, { ...textStory, body: "Second" });
    await post(ben);

    expect(await feed(ben)).toHaveLength(1); // only his own
    await ben.call("POST", `/users/${anna.id}/follow`);
    const groups = await feed(ben);
    expect(groups.map((g) => g.user.id)).toEqual([ben.id, anna.id]);
    expect(groups[1]?.stories.map((s) => s.id)).toEqual([first.id, second.id]);
    expect(groups[1]?.seen).toBe(false);
  });

  it("followers-only stories stay hidden from others; public ones open by link", async () => {
    const hidden = await post(anna);
    const open = await post(anna, { ...textStory, audience: "public" });
    expect((await ben.call("POST", `/stories/${hidden.id}/view`)).status).toBe(404);
    expect((await ben.call("POST", `/stories/${open.id}/view`)).status).toBe(204);
  });

  it("counts each viewer once, never the author, and only the author sees who", async () => {
    await ben.call("POST", `/users/${anna.id}/follow`);
    const story = await post(anna);
    await anna.call("POST", `/stories/${story.id}/view`);
    await ben.call("POST", `/stories/${story.id}/view`);
    await ben.call("POST", `/stories/${story.id}/view`);

    const [mine] = (await anna.call<MyStoryDto[]>("GET", "/me/stories")).body;
    expect(mine?.viewCount).toBe(1);
    expect((await feed(ben))[0]?.seen).toBe(true);
    const viewers = (await anna.call<PublicUser[]>("GET", `/stories/${story.id}/viewers`)).body;
    expect(viewers.map((v) => v.id)).toEqual([ben.id]);
    expect((await ben.call("GET", `/stories/${story.id}/viewers`)).status).toBe(403);
  });

  it("takes one poll vote per person", async () => {
    await ben.call("POST", `/users/${anna.id}/follow`);
    const story = await post(anna, { ...textStory, poll: true });
    const voted = (await ben.call<StoryDto>("POST", `/stories/${story.id}/vote`, { yes: true })).body;
    expect(voted.poll).toEqual({ yes: 1, no: 0, myVote: true });
    const again = (await ben.call<StoryDto>("POST", `/stories/${story.id}/vote`, { yes: false })).body;
    expect(again.poll).toEqual({ yes: 1, no: 0, myVote: true });
  });

  it("reactions and replies reach the author as messages", async () => {
    await ben.call("POST", `/users/${anna.id}/follow`);
    const story = await post(anna);
    expect((await ben.call("PUT", `/stories/${story.id}/reaction`, { kind: "fire" })).status).toBe(204);
    await ben.call("PUT", `/stories/${story.id}/reaction`, { kind: "love" });
    const reply = await ben.call<{ conversationId: string }>("POST", `/stories/${story.id}/reply`, { body: "Yes!" });
    expect(reply.status).toBe(201);

    const [mine] = (await anna.call<MyStoryDto[]>("GET", "/me/stories")).body;
    expect(mine?.reactionCount).toBe(1);
    // Anna doesn't follow Ben, so it arrives as a message request.
    const inbox = (await anna.call<Page<InboxItem>>("GET", "/conversations?folder=requests")).body.items;
    expect(inbox[0]?.id).toBe(reply.body.conversationId);
    expect(inbox[0]?.lastMessage?.body).toContain("Yes!");
  });

  it("expired stories disappear", async () => {
    const story = await post(anna);
    await app
      .get(PrismaService)
      .story.update({ where: { id: story.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await feed(anna)).toEqual([]);
  });

  it("rejects empty or too long text", async () => {
    expect((await anna.call("POST", "/stories", { ...textStory, body: "  " })).status).toBe(400);
    expect((await anna.call("POST", "/stories", { ...textStory, body: "x".repeat(141) })).status).toBe(400);
  });
});
