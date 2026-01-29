import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { IconName } from "@/components/ui/icon.constants";
import "@/scss/components/shell/sidebar-nav.scss";

interface SidebarNavItem {
  label: string;
  href: string;
  icon: IconName;
  current: boolean;
  badge: number;
}

export function SidebarNav({ items }: { items: SidebarNavItem[] }) {
  return (
    <nav className="sidebar_nav" aria-label="Main">
      {items.map((item) => (
        <Link
          key={item.href}
          className="sidebar_nav_link"
          href={item.href}
          aria-current={item.current ? "page" : undefined}
        >
          <Icon name={item.icon} size="md" />
          <span className="sidebar_nav_label">{item.label}</span>
          {item.badge > 0 && <span className="sidebar_nav_badge">{item.badge}</span>}
        </Link>
      ))}
    </nav>
  );
}
