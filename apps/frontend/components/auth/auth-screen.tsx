import type { ReactNode } from "react";
import { AuthHero } from "@/components/auth/auth-hero";
import "@/scss/components/auth/auth-screen.scss";

export function AuthScreen({ children }: { children: ReactNode }) {
  return (
    <div className="auth_screen">
      <AuthHero />
      <main className="auth_screen_panel">{children}</main>
    </div>
  );
}
