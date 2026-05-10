import { NOTIFICATION_SWITCHES } from "@/constants/settings/settings.constants";
import { useSettings } from "@/hooks/settings/use-settings";
import { useUpdateSettings } from "@/hooks/settings/use-update-settings";
import type { NotificationSettings } from "@/types/settings";

export function useNotificationSettings() {
  const notifications = useSettings((settings) => settings.notifications).data;
  const update = useUpdateSettings();

  return {
    switches: NOTIFICATION_SWITCHES.map((item) => ({ ...item, checked: notifications?.[item.key] ?? false })),
    onSwitchChange: (key: keyof NotificationSettings, checked: boolean) => {
      if (notifications) update.mutate({ notifications: { ...notifications, [key]: checked } });
    },
  };
}
