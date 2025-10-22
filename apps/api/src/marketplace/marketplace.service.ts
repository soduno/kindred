import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type {
  ContactSellerResult,
  CreateListingBody,
  ListingDetailDto,
  ListingDto,
  MarketplaceSummaryDto,
  Page,
} from "@some/contracts";
import type { z } from "zod";
import { toPage } from "../common/page.js";
import { MediaService } from "../media/media.service.js";
import { MessagesService } from "../messages/messages.service.js";
import { PresenceService } from "../realtime/presence.service.js";
import { toListing, toListingDetail } from "./listing-row.js";
import { DEFAULT_LOCATION, SEARCH_RADIUS_KM } from "./marketplace.constants.js";
import { type ListingFilters, MarketplaceRepository } from "./marketplace.repository.js";

@Injectable()
export class MarketplaceService {
  constructor(
    private readonly listings: MarketplaceRepository,
    private readonly media: MediaService,
    private readonly messages: MessagesService,
    private readonly presence: PresenceService,
  ) {}

  private readonly mediaUrl = (mediaId: string) => this.media.urlFor(mediaId);

  async list(me: string, filters: ListingFilters): Promise<Page<ListingDto>> {
    const rows = await this.listings.page(me, filters);
    return toPage(rows, filters.limit, (row) => toListing(row, this.mediaUrl));
  }

  async get(id: string, me: string): Promise<ListingDetailDto> {
    const row = await this.listings.detail(id, me);
    if (!row) throw new NotFoundException();
    const online = await this.presence.onlineAmong([row.seller_id]);
    return toListingDetail(row, this.mediaUrl, online.has(row.seller_id));
  }

  async similar(id: string, me: string): Promise<ListingDto[]> {
    const listing = await this.listings.detail(id, me);
    if (!listing) throw new NotFoundException();
    const rows = await this.listings.similar(id, listing.category, me);
    return rows.map((row) => toListing(row, this.mediaUrl));
  }

  async create(me: string, listing: z.output<typeof CreateListingBody>): Promise<ListingDetailDto> {
    const mediaIds = listing.photos.map((photo) => photo.mediaId);
    if (!(await this.media.areOwnedBy(mediaIds, me))) throw new BadRequestException("unknown_media");
    const id = await this.listings.create(me, listing);
    return this.get(id, me);
  }

  async remove(id: string, me: string): Promise<void> {
    if (!(await this.listings.remove(id, me))) throw new NotFoundException();
  }

  async setSaved(me: string, id: string, saved: boolean): Promise<void> {
    if (saved && !(await this.listings.sellerOf(id))) throw new NotFoundException();
    await this.listings.setSaved(me, id, saved);
  }

  /** Opens a conversation with the seller (whatever their message settings) and sends the first message. */
  async contactSeller(me: string, id: string, body: string): Promise<ContactSellerResult> {
    const sellerId = await this.listings.sellerOf(id);
    if (!sellerId) throw new NotFoundException();
    if (sellerId === me) throw new BadRequestException("own_listing");

    const conversation = await this.messages.open(me, sellerId, { asBuyer: true });
    await this.messages.send(me, conversation.id, body);
    return { conversationId: conversation.id };
  }

  async summary(me: string): Promise<MarketplaceSummaryDto> {
    const user = await this.listings.summary(me);
    return {
      savedCount: user.savedListingCount,
      location: { name: user.location ?? DEFAULT_LOCATION, radiusKm: SEARCH_RADIUS_KM },
    };
  }
}
