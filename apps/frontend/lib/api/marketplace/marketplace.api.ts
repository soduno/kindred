import type {
  ContactSellerResult,
  CreateListingInput,
  ListingDetailDto,
  ListingDto,
  MarketplaceSummaryDto,
  Page,
} from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import type { ListingFilters } from "@/types/marketplace";

/** Newest first, filtered on the server. */
export function fetchListings(client: ApiClient, filters: ListingFilters): Promise<Page<ListingDto>> {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.search) params.set("q", filters.search);
  if (filters.savedOnly) params.set("saved", "true");
  return client.call("GET", `/marketplace/listings?${params}`);
}

export function fetchListing(client: ApiClient, listingId: string): Promise<ListingDetailDto> {
  return client.call("GET", `/marketplace/listings/${listingId}`);
}

export function fetchSimilarListings(client: ApiClient, listingId: string): Promise<ListingDto[]> {
  return client.call("GET", `/marketplace/listings/${listingId}/similar`);
}

/** How many listings I've saved, and where I'm searching. */
export function fetchMarketplaceSummary(client: ApiClient): Promise<MarketplaceSummaryDto> {
  return client.call("GET", "/me/marketplace");
}

export function setListingSaved(client: ApiClient, listingId: string, saved: boolean): Promise<void> {
  return client.call(saved ? "PUT" : "DELETE", `/marketplace/listings/${listingId}/save`);
}

export function createListing(client: ApiClient, body: CreateListingInput): Promise<ListingDetailDto> {
  return client.call("POST", "/marketplace/listings", body);
}

/** Sends the first message to the seller, opening (or reusing) our conversation. */
export function contactSeller(client: ApiClient, listingId: string, body: string): Promise<ContactSellerResult> {
  return client.call("POST", `/marketplace/listings/${listingId}/contact`, { body });
}
