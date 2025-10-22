import { Injectable } from "@nestjs/common";
import type { CreateListingBody, ListingCategory } from "@some/contracts";
import { Prisma } from "@some/db";
import type { z } from "zod";
import { containsPattern } from "../common/search-pattern.js";
import { PrismaService } from "../infra/prisma.service.js";
import type { ListingDetailRow, ListingRow } from "./listing-row.js";
import { SIMILAR_LISTINGS } from "./marketplace.constants.js";

export interface ListingFilters {
  category?: ListingCategory;
  q?: string;
  saved?: boolean;
  cursor?: string;
  limit: number;
}

@Injectable()
export class MarketplaceRepository {
  constructor(private readonly db: PrismaService) {}

  /** Live listings, newest first, keyset-paged on id. */
  page(viewerId: string, filters: ListingFilters) {
    const conditions = [Prisma.sql`l.deleted_at IS NULL`];
    if (filters.category) conditions.push(Prisma.sql`l.category = ${filters.category}::listing_category`);
    if (filters.q) conditions.push(Prisma.sql`l.title ILIKE ${containsPattern(filters.q)}`);
    if (filters.saved) {
      conditions.push(Prisma.sql`EXISTS (SELECT 1 FROM listing_saves s
                                          WHERE s.listing_id = l.id AND s.user_id = ${viewerId}::uuid)`);
    }
    if (filters.cursor) conditions.push(Prisma.sql`l.id < ${filters.cursor}::uuid`);

    return this.db.$queryRaw<ListingRow[]>`
      ${selectListings(viewerId)}
       WHERE ${Prisma.join(conditions, " AND ")}
       ORDER BY l.id DESC
       LIMIT ${filters.limit + 1}`;
  }

  async detail(id: string, viewerId: string): Promise<ListingDetailRow | null> {
    const rows = await this.db.$queryRaw<ListingDetailRow[]>`
      SELECT listing.*, l.description, l.city, l.condition, l.delivery, l.payment,
             u.created_at AS seller_since,
             coalesce((SELECT json_agg(json_build_object('mediaId', ph.media_id, 'caption', ph.caption)
                                       ORDER BY ph.position)
                         FROM listing_photos ph WHERE ph.listing_id = l.id), '[]') AS photos
        FROM (${selectListings(viewerId)} WHERE l.id = ${id}::uuid AND l.deleted_at IS NULL) listing
        JOIN listings l ON l.id = listing.id
        JOIN users u ON u.id = l.seller_id`;
    return rows[0] ?? null;
  }

  /** The same category first, then anything else that's new. */
  similar(id: string, category: ListingCategory, viewerId: string) {
    return this.db.$queryRaw<ListingRow[]>`
      ${selectListings(viewerId)}
       WHERE l.deleted_at IS NULL AND l.id <> ${id}::uuid AND l.seller_id <> ${viewerId}::uuid
       ORDER BY (l.category = ${category}::listing_category) DESC, l.id DESC
       LIMIT ${SIMILAR_LISTINGS}`;
  }

  async sellerOf(id: string): Promise<string | null> {
    const listing = await this.db.listing.findFirst({ where: { id, deletedAt: null }, select: { sellerId: true } });
    return listing?.sellerId ?? null;
  }

  async create(sellerId: string, listing: z.output<typeof CreateListingBody>): Promise<string> {
    const { photos, ...fields } = listing;
    const created = await this.db.listing.create({
      data: {
        ...fields,
        sellerId,
        photos: {
          create: photos.map((photo, position) => ({ position, mediaId: photo.mediaId, caption: photo.caption })),
        },
      },
      select: { id: true },
    });
    return created.id;
  }

  /** Takes my listing down; whoever had saved it gets their saved count back. */
  remove(id: string, sellerId: string): Promise<boolean> {
    return this.db.$transaction(async (tx) => {
      const { count } = await tx.listing.updateMany({
        where: { id, sellerId, deletedAt: null },
        data: { deletedAt: new Date() },
      });
      if (count === 0) return false;
      await tx.$executeRaw`
        WITH removed AS (DELETE FROM listing_saves WHERE listing_id = ${id}::uuid RETURNING user_id)
        UPDATE users SET saved_listing_count = saved_listing_count - 1
         WHERE id IN (SELECT user_id FROM removed)`;
      return true;
    });
  }

  /** Saves or unsaves, moving my saved count only when something changed. */
  setSaved(userId: string, listingId: string, saved: boolean): Promise<void> {
    return this.db.$transaction(async (tx) => {
      const changed = saved
        ? await tx.$executeRaw`
            INSERT INTO listing_saves (user_id, listing_id) VALUES (${userId}::uuid, ${listingId}::uuid)
            ON CONFLICT DO NOTHING`
        : await tx.$executeRaw`
            DELETE FROM listing_saves WHERE user_id = ${userId}::uuid AND listing_id = ${listingId}::uuid`;
      if (changed > 0) {
        await tx.user.update({
          where: { id: userId },
          data: { savedListingCount: { increment: saved ? 1 : -1 } },
        });
      }
    });
  }

  summary(userId: string) {
    return this.db.user.findUniqueOrThrow({
      where: { id: userId },
      select: { savedListingCount: true, location: true },
    });
  }
}

function selectListings(viewerId: string): Prisma.Sql {
  return Prisma.sql`
    SELECT l.id, l.title, l.price_amount, l.currency, l.category, l.area, l.created_at,
           l.seller_id, u.handle, u.display_name, u.avatar_url,
           EXISTS (SELECT 1 FROM follows f
                    WHERE f.follower_id = ${viewerId}::uuid AND f.followee_id = l.seller_id) AS following_seller,
           EXISTS (SELECT 1 FROM listing_saves s
                    WHERE s.listing_id = l.id AND s.user_id = ${viewerId}::uuid) AS saved,
           (SELECT ph.media_id FROM listing_photos ph
             WHERE ph.listing_id = l.id ORDER BY ph.position LIMIT 1) AS cover_media_id
      FROM listings l
      JOIN users u ON u.id = l.seller_id`;
}
