import { formatPrice } from "@/lib/format/format-price";
import { listingHref } from "@/lib/marketplace/listing-routes";
import type { ListingSummary } from "@/types/marketplace";

/** A listing plus the labels a grid card shows. */
export function toListingCard(listing: ListingSummary, index: number) {
  return {
    id: listing.id,
    title: listing.title,
    icon: listing.icon,
    imageUrl: listing.imageUrl,
    href: listingHref(listing.id),
    price: formatPrice(listing.price),
    meta: `${listing.area} · ${listing.seller.name.split(" ")[0] ?? listing.seller.name}`,
    followsSeller: listing.followsSeller,
    saved: listing.saved,
    tint: index % 2 === 0 ? "panel" : "field",
  };
}

export type ListingCardView = ReturnType<typeof toListingCard>;
