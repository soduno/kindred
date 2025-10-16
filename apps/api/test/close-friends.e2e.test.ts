import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { CloseFriendDto, StoryDto, StoryGroupDto } from "@some/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

describe("close friends stories", () => {
  let app: NestFastifyApplication;
  let base: string;
  let anna: ApiUser;
  let ben: ApiUser;
  let cleo: ApiUser;

  beforeAll(async () => {
    ({ app, baseUrl: base } = await startTestApp());
  });
  beforeEach(async () => {
    await resetDb(app);
    await resetRateLimits(app);
    [anna, ben, cleo] = [await signUp(base), await signUp(base), await signUp(base)];
  });
  afterAll(() => app.close());

  const storyForCloseFriends = async () =>
    (
      await anna.call<StoryDto>("POST", "/stories", {
        body: "Just for you",
        background: "tomato",
        font: "bold",
        audience: "close_friends",
      })
    ).body;
  const authorsIn = async (user: ApiUser) =>
    (await user.call<StoryGroupDto[]>("GET", "/stories")).body.map((group) => group.user.id);

  it("shows the story only to people on the list, following or not", async () => {
    await cleo.call("POST", `/users/${anna.id}/follow`);
    expect((await anna.call("PUT", `/me/close-friends/${ben.id}`)).status).toBe(204);
    const story = await storyForCloseFriends();

    expect(await authorsIn(ben)).toEqual([anna.id]);
    expect(await authorsIn(cleo)).toEqual([]);
    expect((await cleo.call("POST", `/stories/${story.id}/view`)).status).toBe(404);
  });

  it("lists, removes, and won't add yourself", async () => {
    await anna.call("PUT", `/me/close-friends/${ben.id}`);
    await anna.call("PUT", `/me/close-friends/${ben.id}`);
    const list = (await anna.call<CloseFriendDto[]>("GET", "/me/close-friends")).body;
    expect(list.map((friend) => friend.id)).toEqual([ben.id]);

    await anna.call("DELETE", `/me/close-friends/${ben.id}`);
    expect((await anna.call<CloseFriendDto[]>("GET", "/me/close-friends")).body).toEqual([]);
    expect((await anna.call("PUT", `/me/close-friends/${anna.id}`)).status).toBe(400);
  });
});
