import type { ListingFilters } from "@/types/marketplace";

export const marketplaceKeys = {
  all: ["marketplace"] as const,
  lists: () => [...marketplaceKeys.all, "list"] as const,
  list: (filters: ListingFilters) => [...marketplaceKeys.lists(), filters] as const,
  detail: (listingId: string) => [...marketplaceKeys.all, "detail", listingId] as const,
  similar: (listingId: string) => [...marketplaceKeys.all, "similar", listingId] as const,
  summary: () => [...marketplaceKeys.all, "summary"] as const,
};
