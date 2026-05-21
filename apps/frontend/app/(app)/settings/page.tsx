import type { Metadata } from "next";
import { SettingsPage } from "@/components/settings/settings-page";

export const metadata: Metadata = { title: "Settings · SoMe" };

export default function SettingsRoute() {
  return <SettingsPage />;
}
