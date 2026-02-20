import { useState } from "react";
import { FEED_TABS } from "@/constants/feed/feed.constants";
import { useCurrentHour } from "@/hooks/dom/use-current-hour";
import { useMe } from "@/hooks/shell/use-me";
import { greeting } from "@/lib/feed/greeting";
import type { FeedTab } from "@/types/feed";

export function useDiscoverPage() {
  const [tab, setTab] = useState<FeedTab>("following");
  const hour = useCurrentHour();
  const firstName = useMe().data?.name.split(" ")[0];
  const heading = hour !== null && firstName ? greeting(hour, firstName) : "Discover";

  return {
    tab,
    tabs: FEED_TABS,
    heading,
    onTabChange: setTab,
  };
}
