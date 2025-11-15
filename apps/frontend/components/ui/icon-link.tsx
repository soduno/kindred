import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import "@/scss/components/ui/icon-link.scss";

interface IconLinkProps {
  href: string;
  icon: IconName;
  label: string;
  tone?: "outline" | "floating";
}

export function IconLink({ href, icon, label, tone = "outline" }: IconLinkProps) {
  return (
    <Link className="icon_link" href={href} aria-label={label} data-tone={tone}>
      <Icon name={icon} size="sm" />
    </Link>
  );
}
