"use client";

import { AuthFormHeader } from "@/components/auth/auth-form-header";
import { AuthStepIcon } from "@/components/auth/auth-step-icon";
import { useLogoutPage } from "@/hooks/auth/use-logout-page";
import "@/scss/components/auth/logout-screen.scss";

export function LogoutScreen() {
  const page = useLogoutPage();

  return (
    <div className="logout_screen" aria-busy="true">
      <AuthStepIcon name="log-out" />
      <AuthFormHeader title={page.title}>{page.text}</AuthFormHeader>
    </div>
  );
}
