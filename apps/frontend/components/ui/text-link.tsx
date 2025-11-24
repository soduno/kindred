import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/text-link.scss";

interface TextLinkProps {
  href: string;
  newTab?: boolean;
  children: ReactNode;
}

/** An inline link. `newTab` keeps the current page (and any half-filled form) open. */
export function TextLink({ href, newTab = false, children }: TextLinkProps) {
  return (
    <Link
      className="text_link"
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
    >
      {children}
    </Link>
  );
}
