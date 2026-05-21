import type { CreateListingInput, ListingCategory } from "@some/contracts";
import type { IconName } from "@/components/ui/icon.constants";
import type { Person } from "@/types/people";

export type { ListingCategory };

/** A listing as the sell form has it: the photos are still files to upload. */
export interface NewListing extends Omit<CreateListingInput, "photos"> {
  photos: File[];
}

export interface ListingFilters {
  category: ListingCategory | null;
  search: string;
  savedOnly: boolean;
}

export interface ListingSummary {
  id: string;
  title: string;
  /** Whole kroner. */
  price: number;
  category: ListingCategory;
  icon: IconName;
  area: string;
  seller: Person & { handle: string };
  followsSeller: boolean;
  saved: boolean;
  imageUrl: string | null;
  createdAt: string;
}

export interface Seller extends Person {
  handle: string;
  online: boolean;
  memberSince: string;
  /** "4.8 rating (12)", or "No ratings yet". */
  ratingLabel: string;
  sold: number;
  replyTime: string;
}

export interface ListingPhoto {
  icon: IconName;
  caption: string;
  /** Without one the gallery shows the category icon. */
  imageUrl?: string;
}

export interface ListingDetailRow {
  label: string;
  value: string;
}

export interface ListingDetail extends Omit<ListingSummary, "seller"> {
  city: string;
  delivery: string;
  description: string[];
  details: ListingDetailRow[];
  photos: ListingPhoto[];
  seller: Seller;
}
