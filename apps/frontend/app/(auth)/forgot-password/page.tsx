import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/components/auth/forgot-password-flow";

export const metadata: Metadata = { title: "Reset password · SoMe" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordFlow />;
}
