import type { Metadata } from "next";
import { MarketplacePage } from "@/components/marketplace/marketplace-page";

export const metadata: Metadata = { title: "Marketplace · SoMe" };

export default function MarketplaceRoute() {
  return <MarketplacePage />;
}
