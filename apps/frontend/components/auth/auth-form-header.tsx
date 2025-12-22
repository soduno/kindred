import type { ReactNode } from "react";
import "@/scss/components/auth/auth-form-header.scss";

export function AuthFormHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="auth_form_header">
      <h1 className="auth_form_header_title">{title}</h1>
      <p className="auth_form_header_text">{children}</p>
    </header>
  );
}
