import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/primary-link.scss";

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="primary_link" href={href}>
      {children}
    </Link>
  );
}
