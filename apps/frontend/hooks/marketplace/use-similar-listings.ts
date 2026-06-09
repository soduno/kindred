import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchSimilarListings } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";
import { toListingSummary } from "@/lib/marketplace/to-listing-summary";

export function useSimilarListings(listingId: string) {
  const client = useApi();
  return useQuery({
    queryKey: marketplaceKeys.similar(listingId),
    queryFn: async () => (await fetchSimilarListings(client, listingId)).map(toListingSummary),
  });
}
