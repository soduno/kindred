import type { Metadata } from "next";
import { DiscussionsPage } from "@/components/discussions/discussions-page";

export const metadata: Metadata = { title: "Discussions · SoMe" };

export default function DiscussionsRoute() {
  return <DiscussionsPage />;
}
