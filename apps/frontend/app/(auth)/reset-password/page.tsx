import type { Metadata } from "next";
import { ResetPassword } from "@/components/auth/reset-password";

export const metadata: Metadata = { title: "New password · SoMe" };

export default function ResetPasswordPage() {
  return <ResetPassword />;
}
