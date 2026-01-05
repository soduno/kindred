import type { Metadata } from "next";
import { ActivateAccount } from "@/components/auth/activate-account";

export const metadata: Metadata = { title: "Activate account · SoMe" };

export default function ActivatePage() {
  return <ActivateAccount />;
}
