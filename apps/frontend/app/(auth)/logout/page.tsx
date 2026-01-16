import type { Metadata } from "next";
import { LogoutScreen } from "@/components/auth/logout-screen";

export const metadata: Metadata = { title: "Log out · SoMe" };

export default function LogoutPage() {
  return <LogoutScreen />;
}
