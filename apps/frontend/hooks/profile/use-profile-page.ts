import { useState } from "react";
import { PROFILE_TABS } from "@/constants/wall/wall.constants";
import type { ProfileTab } from "@/types/wall";

export function useProfilePage() {
  const [tab, setTab] = useState<ProfileTab>("wall");

  return { tab, tabs: PROFILE_TABS, onTabChange: setTab };
}
