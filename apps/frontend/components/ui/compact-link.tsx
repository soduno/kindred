import Link from "next/link";
import type { ReactNode } from "react";
import "@/scss/components/ui/compact-button.scss";

interface CompactLinkProps {
  href: string;
  tone?: "brand" | "quiet";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

/** A link that looks like CompactButton, for actions that open a page. */
export function CompactLink({ href, tone = "quiet", size = "md", children }: CompactLinkProps) {
  return (
    <Link className="compact_button" data-tone={tone} data-size={size} href={href}>
      {children}
    </Link>
  );
}
