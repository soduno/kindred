import type { Metadata } from "next";
import { DiscoverPage } from "@/components/feed/discover-page";

export const metadata: Metadata = { title: "Discover · SoMe" };

export default function HomePage() {
  return <DiscoverPage />;
}
