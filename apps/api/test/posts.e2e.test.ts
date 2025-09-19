import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { FeedItem, Page, PostDetailDto, ProfileDto, ReactionResult } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("posts, reactions and feed", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;
  let ben: ApiUser;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
    await resetDb(app);
  });
  beforeEach(async () => {
    await resetRateLimits(app);
    anna = await signUp(base);
    ben = await signUp(base);
  });
  afterAll(() => app.close());

  const post = async (author: ApiUser, body: string, replyToId?: string) =>
    (await author.call<FeedItem>("POST", "/posts", { body, replyToId })).body;

  it("creates a post with the author inline and counts it on the profile", async () => {
    const res = await anna.call<FeedItem>("POST", "/posts", { body: "  Hello Kindred  " });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      body: "Hello Kindred",
      author: { id: anna.id, handle: anna.handle },
      reactionTotal: 0,
      reactions: {},
      myReaction: null,
      replyCount: 0,
    });
    expect((await anna.call<ProfileDto>("GET", "/me")).body.postCount).toBe(1);
  });

  it("rejects an empty post", async () => {
    expect((await anna.call("POST", "/posts", { body: "   " })).status).toBe(400);
  });

  describe("reactions", () => {
    it("counts one reaction per person, moves it when changed and removes it", async () => {
      const { id } = await post(anna, "React to me");

      await ben.call("PUT", `/posts/${id}/reaction`, { kind: "love" });
      const both = await anna.call<ReactionResult>("PUT", `/posts/${id}/reaction`, { kind: "love" });
      expect(both.body).toMatchObject({ reactionTotal: 2, reactions: { love: 2 }, myReaction: "love" });

      const changed = await ben.call<ReactionResult>("PUT", `/posts/${id}/reaction`, { kind: "fire" });
      expect(changed.body).toMatchObject({ reactionTotal: 2, reactions: { love: 1, fire: 1 }, myReaction: "fire" });

      const removed = await ben.call<ReactionResult>("DELETE", `/posts/${id}/reaction`);
      expect(removed.body).toEqual({ postId: id, reactionTotal: 1, reactions: { love: 1 }, myReaction: null });

      const seenByAnna = await anna.call<PostDetailDto>("GET", `/posts/${id}`);
      expect(seenByAnna.body).toMatchObject({ reactionTotal: 1, myReaction: "love" });
    });

    it("takes a dislike like any other reaction", async () => {
      const { id } = await post(anna, "Pineapple belongs on pizza");
      const res = await ben.call<ReactionResult>("PUT", `/posts/${id}/reaction`, { kind: "dislike" });
      expect(res.body).toMatchObject({ reactionTotal: 1, reactions: { dislike: 1 }, myReaction: "dislike" });
    });

    it("doesn't double count the same reaction sent twice at once", async () => {
      const { id } = await post(anna, "Double tap");
      await Promise.all([
        ben.call("PUT", `/posts/${id}/reaction`, { kind: "haha" }),
        ben.call("PUT", `/posts/${id}/reaction`, { kind: "haha" }),
      ]);
      const detail = await ben.call<PostDetailDto>("GET", `/posts/${id}`);
      expect(detail.body).toMatchObject({ reactionTotal: 1, reactions: { haha: 1 } });
    });

    it("404s for a post that doesn't exist", async () => {
      const res = await anna.call("PUT", "/posts/0193f2a0-0000-7000-8000-000000000000/reaction", { kind: "love" });
      expect(res.status).toBe(404);
    });
  });

  describe("replies", () => {
    it("keeps threads one level deep and counts every reply on the post", async () => {
      const root = await post(anna, "Root");
      const reply = await post(ben, "A reply", root.id);
      const answer = await post(anna, "An answer to the reply", reply.id);
      const answerToAnswer = await post(ben, "Answering the answer", answer.id);

      expect(answer.replyToId).toBe(reply.id);
      expect(answerToAnswer.replyToId).toBe(reply.id);

      const detail = await anna.call<PostDetailDto>("GET", `/posts/${root.id}`);
      expect(detail.body.replyCount).toBe(3);

      const replies = await anna.call<Page<FeedItem>>("GET", `/posts/${root.id}/replies?sort=latest`);
      expect(replies.body.items.map((item) => item.body)).toEqual([
        "A reply",
        "An answer to the reply",
        "Answering the answer",
      ]);
    });

    it("doesn't count replies as profile posts", async () => {
      const root = await post(anna, "Root");
      await post(ben, "Reply", root.id);
      expect((await ben.call<ProfileDto>("GET", "/me")).body.postCount).toBe(0);
    });
  });

  describe("feed", () => {
    it("Following shows my posts and the people I follow, newest first, page by page", async () => {
      await post(ben, "Ben before the follow");
      await post(anna, "Anna 1");
      expect((await anna.call<Page<FeedItem>>("GET", "/feed?tab=following")).body.items).toHaveLength(1);

      await anna.call("POST", `/users/${ben.id}/follow`);
      await post(ben, "Ben 2");

      const first = await anna.call<Page<FeedItem>>("GET", "/feed?tab=following&limit=2");
      expect(first.body.items.map((item) => item.body)).toEqual(["Ben 2", "Anna 1"]);
      expect(first.body.nextCursor).not.toBeNull();

      const second = await anna.call<Page<FeedItem>>(
        "GET",
        `/feed?tab=following&limit=2&cursor=${first.body.nextCursor}`,
      );
      expect(second.body.items.map((item) => item.body)).toEqual(["Ben before the follow"]);
      expect(second.body.nextCursor).toBeNull();
    });

    it("Top sorts by reactions", async () => {
      const quiet = await post(anna, "Quiet");
      const loud = await post(anna, "Loud");
      await post(anna, "Newest");
      await ben.call("PUT", `/posts/${loud.id}/reaction`, { kind: "fire" });
      await anna.call("PUT", `/posts/${loud.id}/reaction`, { kind: "fire" });
      await ben.call("PUT", `/posts/${quiet.id}/reaction`, { kind: "love" });

      const top = await anna.call<Page<FeedItem>>("GET", "/feed?tab=following&sort=top&limit=2");
      expect(top.body.items.map((item) => item.body)).toEqual(["Loud", "Quiet"]);

      const rest = await anna.call<Page<FeedItem>>(
        "GET",
        `/feed?tab=following&sort=top&limit=2&cursor=${top.body.nextCursor}`,
      );
      expect(rest.body.items.map((item) => item.body)).toEqual(["Newest"]);
    });

    it("For you includes people I don't follow, marked as suggested, and leaves out replies", async () => {
      const bens = await post(ben, "Hi from Ben");
      await post(anna, "A reply", bens.id);

      const feed = await anna.call<Page<FeedItem>>("GET", "/feed?tab=for-you");
      const fromBen = feed.body.items.find((item) => item.id === bens.id);
      expect(fromBen?.reason).toBe("Suggested for you");
      expect(feed.body.items.some((item) => item.body === "A reply")).toBe(false);
    });
  });
});
