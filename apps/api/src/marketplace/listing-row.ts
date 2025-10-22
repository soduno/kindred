import type { ListingCategory, ListingDetailDto, ListingDto } from "@some/contracts";

export interface ListingRow {
  id: string;
  title: string;
  price_amount: number;
  currency: string;
  category: ListingCategory;
  area: string;
  created_at: Date;
  seller_id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  following_seller: boolean;
  saved: boolean;
  cover_media_id: string | null;
}

export interface ListingDetailRow extends ListingRow {
  description: string;
  city: string;
  condition: string | null;
  delivery: string;
  payment: string | null;
  seller_since: Date;
  photos: { mediaId: string; caption: string }[];
}

type MediaUrl = (mediaId: string) => string;

export function toListing(row: ListingRow, mediaUrl: MediaUrl): ListingDto {
  return {
    id: row.id,
    title: row.title,
    price: { amount: row.price_amount, currency: row.currency },
    category: row.category,
    area: row.area,
    seller: { id: row.seller_id, handle: row.handle, displayName: row.display_name, avatarUrl: row.avatar_url },
    followingSeller: row.following_seller,
    saved: row.saved,
    imageUrl: row.cover_media_id ? mediaUrl(row.cover_media_id) : null,
    createdAt: row.created_at.toISOString(),
  };
}

export function toListingDetail(row: ListingDetailRow, mediaUrl: MediaUrl, sellerOnline: boolean): ListingDetailDto {
  const listing = toListing(row, mediaUrl);
  const details = [
    { label: "Condition", value: row.condition },
    { label: "Delivery", value: row.delivery },
    { label: "Payment", value: row.payment },
  ].filter((detail): detail is { label: string; value: string } => !!detail.value);

  return {
    ...listing,
    description: row.description,
    photos: row.photos.map((photo) => ({ url: mediaUrl(photo.mediaId), caption: photo.caption })),
    details,
    city: row.city,
    delivery: row.delivery,
    seller: {
      ...listing.seller,
      online: sellerOnline,
      memberSince: row.seller_since.toISOString(),
      // Ratings, sales and reply times come with reviews and "mark as sold".
      rating: null,
      ratingCount: 0,
      soldCount: 0,
      replyMinutes: null,
    },
  };
}
