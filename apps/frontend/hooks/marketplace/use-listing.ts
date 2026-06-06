import { useQuery } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { fetchListing } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";
import { toListingDetail } from "@/lib/marketplace/to-listing-detail";

export function useListing(listingId: string) {
  const client = useApi();
  return useQuery({
    queryKey: marketplaceKeys.detail(listingId),
    queryFn: async () => toListingDetail(await fetchListing(client, listingId)),
    retry: false,
  });
}
