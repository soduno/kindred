"use client";

import { SettingsPanel } from "@/components/settings/settings-panel";
import { Switch } from "@/components/ui/switch";
import { useNotificationSettings } from "@/hooks/settings/use-notification-settings";

export function NotificationPreferences() {
  const notifications = useNotificationSettings();

  return (
    <SettingsPanel title="Notifications">
      {notifications.switches.map((item) => (
        <Switch
          key={item.key}
          label={item.label}
          hint={item.hint}
          checked={item.checked}
          onChange={(checked) => notifications.onSwitchChange(item.key, checked)}
        />
      ))}
    </SettingsPanel>
  );
}
