import type { IconName } from "@/components/ui/icon.constants";
import type { ListingCategory } from "@/types/marketplace";

export const MARKETPLACE_PATH = "/marketplace";

/** Shown where a listing has no photo. */
export const CATEGORY_ICON: Record<ListingCategory, IconName> = {
  music: "music",
  bikes: "bike",
  home: "sofa",
  cameras: "camera",
  clothes: "shirt",
  tech: "monitor",
};

export const ORE_PER_KRONE = 100;
/** Searching waits for a pause in typing. */
export const LISTING_SEARCH_DELAY_MS = 250;

export const LISTING_CATEGORIES: { id: ListingCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "music", label: "Music gear" },
  { id: "bikes", label: "Bikes" },
  { id: "home", label: "Home" },
  { id: "cameras", label: "Cameras" },
  { id: "clothes", label: "Clothes" },
  { id: "tech", label: "Tech" },
];

export const QUICK_QUESTIONS = ["Is it still available?", "Can you ship it?", "Is the price negotiable?"];

export const SELL_PATH = "/marketplace/sell";

export const CONDITION_OPTIONS = [
  { value: "New", label: "New" },
  { value: "Used, like new", label: "Used, like new" },
  { value: "Used, good", label: "Used, good" },
  { value: "Used, fair", label: "Used, fair" },
];

export const DELIVERY_OPTIONS = [
  { value: "Pickup or shipping", label: "Pickup or shipping" },
  { value: "Pickup only", label: "Pickup only" },
  { value: "Shipping only", label: "Shipping only" },
];

export const HOME_AREA = "Copenhagen";

export const LISTING_PHOTO_MAX = 6;
export const LISTING_TITLE_MAX = 80;
export const LISTING_DESCRIPTION_MAX = 1000;
export const LISTING_PRICE_MAX = 1_000_000;

export const SIMILAR_LISTING_COUNT = 4;

export const SAFETY_TIP =
  "Tip: meet in a public place or use tracked shipping. Never pay outside Kindred before you have seen the item.";
