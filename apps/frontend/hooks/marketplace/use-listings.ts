import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchListings } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";
import { toListingSummary } from "@/lib/marketplace/to-listing-summary";
import type { ListingFilters } from "@/types/marketplace";

/** The newest page for the filters; the previous results stay on screen while new ones load. */
export function useListings(filters: ListingFilters) {
  const client = useApi();
  return useQuery({
    queryKey: marketplaceKeys.list(filters),
    queryFn: async () => (await fetchListings(client, filters)).items.map(toListingSummary),
    placeholderData: keepPreviousData,
  });
}
