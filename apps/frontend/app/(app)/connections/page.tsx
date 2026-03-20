import type { Metadata } from "next";
import { ConnectionsPage } from "@/components/connections/connections-page";

export const metadata: Metadata = { title: "Connections · SoMe" };

export default function ConnectionsRoute() {
  return <ConnectionsPage />;
}
