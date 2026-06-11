import type { Metadata } from "next";
import { SellPage } from "@/components/marketplace/sell-page";

export const metadata: Metadata = { title: "Sell something · SoMe" };

export default function SellRoute() {
  return <SellPage />;
}
