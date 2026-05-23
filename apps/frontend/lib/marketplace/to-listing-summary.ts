import type { ListingDto } from "@some/contracts";
import { CATEGORY_ICON, ORE_PER_KRONE } from "@/constants/marketplace/marketplace.constants";
import { toPerson } from "@/lib/people/to-person";
import type { ListingSummary } from "@/types/marketplace";

export function toListingSummary(listing: ListingDto): ListingSummary {
  return {
    id: listing.id,
    title: listing.title,
    price: Math.round(listing.price.amount / ORE_PER_KRONE),
    category: listing.category,
    icon: CATEGORY_ICON[listing.category],
    area: listing.area,
    seller: { ...toPerson(listing.seller), handle: listing.seller.handle },
    followsSeller: listing.followingSeller,
    saved: listing.saved,
    imageUrl: listing.imageUrl,
    createdAt: listing.createdAt,
  };
}
