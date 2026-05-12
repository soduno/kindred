import { useState } from "react";
import { SETTINGS_SECTIONS } from "@/constants/settings/settings.constants";
import { useSettings } from "@/hooks/settings/use-settings";
import type { SettingsSection } from "@/types/settings";

/** Each section loads its own data; the page waits only for the shared settings. */

export function useSettingsPage() {
  const [section, setSection] = useState<SettingsSection>("privacy");
  const settings = useSettings();

  return {
    section,
    sections: SETTINGS_SECTIONS.map((item) => ({ ...item, current: item.id === section })),
    loading: settings.isPending,
    onSectionChange: setSection,
  };
}
