import { type ChangeEvent, useState } from "react";
import { LISTING_CATEGORIES, LISTING_SEARCH_DELAY_MS, SELL_PATH } from "@/constants/marketplace/marketplace.constants";
import { useDebouncedValue } from "@/hooks/dom/use-debounced-value";
import { useListings } from "@/hooks/marketplace/use-listings";
import { useMarketplaceSummary } from "@/hooks/marketplace/use-marketplace-summary";
import { useSetSaved } from "@/hooks/marketplace/use-set-saved";
import { toListingCard } from "@/lib/marketplace/to-listing-card";
import type { ListingCategory } from "@/types/marketplace";

export function useMarketplacePage() {
  const [category, setCategory] = useState<ListingCategory | "all">("all");
  const [search, setSearch] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const query = useDebouncedValue(search.trim(), LISTING_SEARCH_DELAY_MS);
  const listings = useListings({ category: category === "all" ? null : category, search: query, savedOnly });
  const summary = useMarketplaceSummary().data;
  const setSaved = useSetSaved();

  const cards = (listings.data ?? []).map(toListingCard);

  function emptyText(): string {
    if (query) return `No listings match "${query}". Try another word or category.`;
    if (savedOnly) return "Listings you save show up here.";
    return "Nothing here yet.";
  }

  return {
    categories: LISTING_CATEGORIES,
    category,
    search,
    cards,
    savedOnly,
    savedLabel: `Saved · ${summary?.savedCount ?? 0}`,
    sellHref: SELL_PATH,
    locationLabel: summary ? `${summary.location.name} · ${summary.location.radiusKm} km` : "",
    loading: listings.isPending,
    empty: listings.isSuccess && cards.length === 0,
    emptyText: emptyText(),
    onCategoryChange: setCategory,
    onSearchChange: (event: ChangeEvent<HTMLInputElement>) => setSearch(event.target.value),
    onToggleSavedOnly: () => setSavedOnly((on) => !on),
    onToggleSaved: (listingId: string, saved: boolean) => setSaved.mutate({ listingId, saved: !saved }),
  };
}
