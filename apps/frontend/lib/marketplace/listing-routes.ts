import { MARKETPLACE_PATH } from "@/constants/marketplace/marketplace.constants";

export function listingHref(listingId: string): string {
  return `${MARKETPLACE_PATH}/${listingId}`;
}
