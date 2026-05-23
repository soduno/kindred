import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useApi } from "@/hooks/api/use-api";
import { createListing } from "@/lib/api/marketplace/marketplace.api";
import { marketplaceKeys } from "@/lib/api/marketplace/marketplace.keys";
import { uploadMedia } from "@/lib/api/media/media.api";
import { toListingDetail } from "@/lib/marketplace/to-listing-detail";
import type { NewListing } from "@/types/marketplace";

/** Uploads the photos side by side, then creates the listing with them in the chosen order. */
export function useCreateListing() {
  const client = useApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ photos, ...listing }: NewListing) => {
      const uploaded = await Promise.all(photos.map((file) => uploadMedia(client, file)));
      const created = await createListing(client, {
        ...listing,
        photos: uploaded.map((media) => ({ mediaId: media.id, caption: "" })),
      });
      return toListingDetail(created);
    },
    onSuccess: (listing) => {
      queryClient.setQueryData(marketplaceKeys.detail(listing.id), listing);
      queryClient.invalidateQueries({ queryKey: marketplaceKeys.lists() });
    },
  });
}
