import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type {
  ContactSellerResult,
  CreateListingInput,
  InboxItem,
  ListingDetailDto,
  ListingDto,
  MarketplaceSummaryDto,
  MediaDto,
  Page,
} from "@some/contracts";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { type ApiUser, signUp } from "./support/api-user.js";
import { resetDb, resetRateLimits, startTestApp } from "./support/test-app.js";

const synth: CreateListingInput = {
  title: "Korg Minilogue synth",
  description: "Barely used, comes with the original box.",
  priceAmount: 310_000,
  category: "music",
  area: "Nørrebro",
  city: "Copenhagen",
  condition: "Like new",
  delivery: "Pickup or shipping",
};

describe("marketplace", () => {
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

  const sell = async (user: ApiUser, listing: Partial<CreateListingInput> = {}) =>
    (await user.call<ListingDetailDto>("POST", "/marketplace/listings", { ...synth, ...listing })).body;
  const browse = async (user: ApiUser, query = "") =>
    (await user.call<Page<ListingDto>>("GET", `/marketplace/listings?${query}`)).body.items.map((l) => l.title);

  it("lists, filters by category and searches titles, newest first", async () => {
    await sell(anna);
    await sell(anna, { title: "Cargo bike, blue", category: "bikes" });
    await sell(ben, { title: "Fuji X100 camera", category: "cameras" });

    expect(await browse(ben)).toEqual(["Fuji X100 camera", "Cargo bike, blue", "Korg Minilogue synth"]);
    expect(await browse(ben, "category=bikes")).toEqual(["Cargo bike, blue"]);
    expect(await browse(ben, "q=korg")).toEqual(["Korg Minilogue synth"]);
    expect(await browse(ben, "q=100%25")).toEqual([]);
  });

  it("creates a listing with my own photos only", async () => {
    const image = await sharp({ create: { width: 400, height: 300, channels: 3, background: "#222" } })
      .jpeg()
      .toBuffer();
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(image)], { type: "image/jpeg" }), "synth.jpg");
    const upload = await fetch(`${base}/media`, {
      method: "POST",
      headers: { authorization: `Bearer ${anna.token}` },
      body: form,
    });
    const media = (await upload.json()) as MediaDto;

    const listing = await sell(anna, { photos: [{ mediaId: media.id, caption: "Front" }] });
    expect(listing.photos).toEqual([{ url: expect.stringContaining(media.id), caption: "Front" }]);
    expect(listing.details).toEqual([
      { label: "Condition", value: "Like new" },
      { label: "Delivery", value: "Pickup or shipping" },
    ]);
    expect((await browse(anna))[0]).toBe("Korg Minilogue synth");

    const stolen = await ben.call("POST", "/marketplace/listings", { ...synth, photos: [{ mediaId: media.id }] });
    expect(stolen.status).toBe(400);
  });

  it("saves listings and keeps the saved count, also when a listing is taken down", async () => {
    const listing = await sell(anna);
    const summary = async () => (await ben.call<MarketplaceSummaryDto>("GET", "/me/marketplace")).body.savedCount;

    await ben.call("PUT", `/marketplace/listings/${listing.id}/save`);
    await ben.call("PUT", `/marketplace/listings/${listing.id}/save`);
    expect(await summary()).toBe(1);
    expect(await browse(ben, "saved=true")).toEqual(["Korg Minilogue synth"]);

    expect((await ben.call("DELETE", `/marketplace/listings/${listing.id}`)).status).toBe(404);
    expect((await anna.call("DELETE", `/marketplace/listings/${listing.id}`)).status).toBe(204);
    expect(await summary()).toBe(0);
    expect((await ben.call("GET", `/marketplace/listings/${listing.id}`)).status).toBe(404);
  });

  it("messages the seller, even one who only takes messages from followers", async () => {
    const listing = await sell(anna);
    await anna.call("PATCH", "/me/settings", { dmAudience: "followers" });

    const contact = await ben.call<ContactSellerResult>("POST", `/marketplace/listings/${listing.id}/contact`, {
      body: "Is it still available?",
    });
    expect(contact.status).toBe(201);
    const inbox = (await anna.call<Page<InboxItem>>("GET", "/conversations?folder=requests")).body.items;
    expect(inbox[0]).toMatchObject({
      id: contact.body.conversationId,
      lastMessage: { body: "Is it still available?" },
    });

    expect((await anna.call("POST", `/marketplace/listings/${listing.id}/contact`, { body: "Hi" })).status).toBe(400);
  });
});
