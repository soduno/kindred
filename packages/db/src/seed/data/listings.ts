import type { ListingCategory } from "../../generated/enums.js";

export interface SeedListing {
  title: string;
  description: string;
  /** In whole kroner; stored in øre. */
  priceKroner: number;
  category: ListingCategory;
  area: string;
  city: string;
  condition: string;
  delivery: string;
  payment: string;
}

export const SEED_LISTINGS: SeedListing[] = [
  {
    title: "Korg Minilogue XD",
    description:
      "Barely used, comes with the original box and power supply. Selling because I moved to hardware sequencers.",
    priceKroner: 3200,
    category: "music",
    area: "Valby",
    city: "Copenhagen",
    condition: "Like new",
    delivery: "Pickup or shipping",
    payment: "MobilePay or cash",
  },
  {
    title: "Vintage road bike, 56 cm frame",
    description: "Steel frame from the 80s, new tyres and brake pads. Rides beautifully.",
    priceKroner: 1800,
    category: "bikes",
    area: "Amager",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup only",
    payment: "MobilePay",
  },
  {
    title: "Oak dining table for six",
    description: "Solid oak, a few small marks on the top. You'll need a van.",
    priceKroner: 2500,
    category: "home",
    area: "Frederiksberg",
    city: "Frederiksberg",
    condition: "Good",
    delivery: "Pickup only",
    payment: "MobilePay or bank transfer",
  },
  {
    title: "Canon AE-1 with 50 mm f/1.8",
    description: "Light seals replaced last year, meter works. Great first film camera.",
    priceKroner: 1400,
    category: "cameras",
    area: "Christianshavn",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup or shipping",
    payment: "MobilePay",
  },
  {
    title: "Wool winter coat, size M",
    description: "Dark navy, worn one season. Very warm.",
    priceKroner: 650,
    category: "clothes",
    area: "Nørrebro",
    city: "Copenhagen",
    condition: "Like new",
    delivery: "Pickup or shipping",
    payment: "MobilePay",
  },
  {
    title: "Mechanical keyboard, 75% layout",
    description: "Hot-swappable, tactile switches, PBT keycaps. USB-C cable included.",
    priceKroner: 900,
    category: "tech",
    area: "Nordvest",
    city: "Copenhagen",
    condition: "Like new",
    delivery: "Pickup or shipping",
    payment: "MobilePay",
  },
  {
    title: "Studio monitors, pair",
    description: "5 inch nearfield monitors with isolation pads. Moving abroad, must go.",
    priceKroner: 2200,
    category: "music",
    area: "Vesterbro",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup only",
    payment: "MobilePay or cash",
  },
  {
    title: "Cargo bike with rain cover",
    description: "Two-wheeled cargo bike, fits two kids. Serviced in October.",
    priceKroner: 7500,
    category: "bikes",
    area: "Østerbro",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup only",
    payment: "Bank transfer",
  },
  {
    title: "Paper lamp shade, 60 cm",
    description: "Classic white paper shade. Cord and bulb not included.",
    priceKroner: 150,
    category: "home",
    area: "Nørrebro",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup only",
    payment: "MobilePay",
  },
  {
    title: "35 mm film scanner",
    description: "Scans negatives and slides at up to 3600 dpi. Works with current macOS.",
    priceKroner: 1100,
    category: "cameras",
    area: "Aarhus C",
    city: "Aarhus",
    condition: "Good",
    delivery: "Pickup or shipping",
    payment: "MobilePay",
  },
  {
    title: "27 inch 4K monitor",
    description: "IPS panel, USB-C with power delivery. Includes the stand.",
    priceKroner: 1900,
    category: "tech",
    area: "Valby",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup only",
    payment: "MobilePay",
  },
  {
    title: "Rain jacket, size L",
    description: "Waterproof, taped seams, perfect for cycling in November.",
    priceKroner: 400,
    category: "clothes",
    area: "Vesterbro",
    city: "Copenhagen",
    condition: "Good",
    delivery: "Pickup or shipping",
    payment: "MobilePay",
  },
];
