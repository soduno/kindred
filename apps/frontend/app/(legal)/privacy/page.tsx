import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { PRIVACY } from "@/constants/legal/legal.constants";

export const metadata: Metadata = { title: "Privacy · SoMe" };

export default function PrivacyRoute() {
  return <LegalPage document={PRIVACY} />;
}
