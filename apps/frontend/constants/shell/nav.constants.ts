import type { IconName } from "@/components/ui/icon.constants";

export type NavBadgeSource = "connections" | "messages";

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
  badge?: NavBadgeSource;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Discover", href: "/", icon: "compass" },
  { label: "Discussions", href: "/discussions", icon: "chat" },
  { label: "Marketplace", href: "/marketplace", icon: "bag" },
  { label: "Connections", href: "/connections", icon: "users", badge: "connections" },
  { label: "Messages", href: "/messages", icon: "mail", badge: "messages" },
  { label: "Profile", href: "/profile", icon: "user" },
  { label: "Settings", href: "/settings", icon: "sliders" },
];

export const NOTIFICATIONS_PATH = "/notifications";
export const NEW_POST_PATH = "/";
