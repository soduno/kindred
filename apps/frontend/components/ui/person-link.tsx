import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/person-link.scss";

/** A person's name that links to their profile when they have one, and stays plain text otherwise. */
export function PersonLink({ href, children }: { href: string | null; children: ReactNode }) {
  if (!href) {
    return <>{children}</>;
  }

  return (
    <Link className="person_link" href={href}>
      {children}
    </Link>
  );
}
