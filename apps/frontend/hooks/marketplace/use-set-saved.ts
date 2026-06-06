import type { MarketplaceSummaryDto } from "@some/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { setListingSaved } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";
import type { ListingDetail, ListingSummary } from "@/types/marketplace";

interface SaveChange {
  listingId: string;
  saved: boolean;
}

/** Optimistic save toggle, kept in step in every grid, on the listing page and in the Saved count. */
export function useSetSaved() {
  const client = useApi();
  const queryClient = useQueryClient();

  function write({ listingId, saved }: SaveChange) {
    const mark = <T extends ListingSummary>(listing: T): T =>
      listing.id === listingId ? { ...listing, saved } : listing;
    queryClient.setQueriesData<ListingSummary[]>({ queryKey: marketplaceKeys.lists() }, (listings) =>
      listings?.map(mark),
    );
    queryClient.setQueryData<ListingDetail>(marketplaceKeys.detail(listingId), (listing) => listing && mark(listing));
    queryClient.setQueryData<MarketplaceSummaryDto>(
      marketplaceKeys.summary(),
      (summary) => summary && { ...summary, savedCount: summary.savedCount + (saved ? 1 : -1) },
    );
  }

  return useMutation({
    mutationFn: ({ listingId, saved }: SaveChange) => setListingSaved(client, listingId, saved),
    onMutate: async (change) => {
      await queryClient.cancelQueries({ queryKey: marketplaceKeys.all });
      write(change);
    },
    onError: (_error, change) => write({ ...change, saved: !change.saved }),
  });
}
