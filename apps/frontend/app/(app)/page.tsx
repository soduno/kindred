import type { Metadata } from "next";
import { DiscoverPage } from "@/components/feed/discover-page";

// SessionGate waits for the browser to restore the session before rendering this page.
export const instant = false;

export const metadata: Metadata = { title: "Discover · SoMe" };

export default function HomePage() {
  return <DiscoverPage />;
}
