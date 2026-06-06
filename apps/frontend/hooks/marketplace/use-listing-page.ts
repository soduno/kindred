import { LISTING_CATEGORIES, MARKETPLACE_PATH } from "@/constants/marketplace/marketplace.constants";
import { useListing } from "@/hooks/marketplace/use-listing";
import { useSimilarListings } from "@/hooks/marketplace/use-similar-listings";
import { toListingCard } from "@/lib/marketplace/to-listing-card";
import { handleHref } from "@/lib/profiles/handle-href";

export function useListingPage(listingId: string) {
  const listing = useListing(listingId);
  const similar = useSimilarListings(listingId);
  const data = listing.data;

  return {
    loading: listing.isPending,
    missing: listing.isError,
    listing: data,
    sellerHref: data ? handleHref(data.seller.handle) : null,
    backHref: MARKETPLACE_PATH,
    categoryLabel: LISTING_CATEGORIES.find((category) => category.id === data?.category)?.label ?? "",
    similar: (similar.data ?? []).map(toListingCard),
  };
}
