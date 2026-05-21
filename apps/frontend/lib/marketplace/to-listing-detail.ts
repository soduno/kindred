import type { ListingDetailDto } from "@some/contracts";
import { CATEGORY_ICON } from "@/constants/marketplace/marketplace.constants";
import { toListingSummary } from "@/lib/marketplace/to-listing-summary";
import { toPerson } from "@/lib/people/to-person";
import type { ListingDetail, Seller } from "@/types/marketplace";

const MINUTES_PER_HOUR = 60;

function replyTimeOf(minutes: number | null): string {
  if (minutes === null) return "New seller";
  if (minutes < MINUTES_PER_HOUR) return `Replies within ${minutes} min`;
  return `Replies within ${Math.round(minutes / MINUTES_PER_HOUR)} h`;
}

function toSeller(seller: ListingDetailDto["seller"]): Seller {
  return {
    ...toPerson(seller),
    handle: seller.handle,
    online: seller.online,
    memberSince: String(new Date(seller.memberSince).getFullYear()),
    ratingLabel: seller.rating === null ? "No ratings yet" : `${seller.rating} rating (${seller.ratingCount})`,
    sold: seller.soldCount,
    replyTime: replyTimeOf(seller.replyMinutes),
  };
}

export function toListingDetail(listing: ListingDetailDto): ListingDetail {
  const icon = CATEGORY_ICON[listing.category];
  return {
    ...toListingSummary(listing),
    city: listing.city,
    delivery: listing.delivery,
    description: listing.description.split(/\n+/).filter(Boolean),
    details: listing.details,
    photos:
      listing.photos.length > 0
        ? listing.photos.map((photo) => ({ icon, caption: photo.caption, imageUrl: photo.url ?? undefined }))
        : [{ icon, caption: "No photos yet" }],
    seller: toSeller(listing.seller),
  };
}
