import { WALL_AUDIENCE_OPTIONS, WALL_SWITCHES } from "@/constants/wall/wall.constants";
import { useUpdateWallSettings } from "@/hooks/wall/use-update-wall-settings";
import { useWallSettings } from "@/hooks/wall/use-wall-settings";
import type { WallAudience, WallSettings } from "@/types/wall";

type SwitchKey = Exclude<keyof WallSettings, "audience">;

export function useWallSettingsPanel() {
  const settings = useWallSettings().data;
  const update = useUpdateWallSettings();

  return {
    loading: !settings,
    audience: settings?.audience ?? "followers",
    audienceOptions: WALL_AUDIENCE_OPTIONS,
    switches: WALL_SWITCHES.map((item) => ({ ...item, checked: settings?.[item.key] ?? false })),
    onAudienceChange: (audience: WallAudience) => update.mutate({ audience }),
    onSwitchChange: (key: SwitchKey, checked: boolean) => update.mutate({ [key]: checked }),
  };
}
