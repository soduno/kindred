import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { TERMS } from "@/constants/legal/legal.constants";

export const metadata: Metadata = { title: "Terms · SoMe" };

export default function TermsRoute() {
  return <LegalPage document={TERMS} />;
}
