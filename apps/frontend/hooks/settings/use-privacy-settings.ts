import {
  DM_AUDIENCE_SEGMENTS,
  PRIVACY_SWITCHES,
  WALL_AUDIENCE_SEGMENTS,
} from "@/constants/settings/settings.constants";
import { useSettings } from "@/hooks/settings/use-settings";
import { useUpdateSettings } from "@/hooks/settings/use-update-settings";
import { useUpdateWallSettings } from "@/hooks/wall/use-update-wall-settings";
import { useWallSettings } from "@/hooks/wall/use-wall-settings";
import type { DmAudience } from "@/types/settings";
import type { WallAudience } from "@/types/wall";

/** Account privacy lives in /me/settings; who may post on my wall in the wall settings. */
export function usePrivacySettings() {
  const settings = useSettings().data;
  const wall = useWallSettings().data;
  const update = useUpdateSettings();
  const updateWall = useUpdateWallSettings();
  const blockedCount = settings?.blockedCount ?? 0;

  return {
    switches: PRIVACY_SWITCHES.map((item) => {
      const checked = settings?.[item.key] ?? false;
      return {
        key: item.key,
        label: item.label,
        checked,
        hint: checked && item.hintWhenOn ? item.hintWhenOn : item.hint,
      };
    }),
    wallAudience: wall?.audience ?? "followers",
    wallSegments: WALL_AUDIENCE_SEGMENTS,
    dmAudience: settings?.dmAudience ?? "everyone",
    dmSegments: DM_AUDIENCE_SEGMENTS,
    blockedLabel: blockedCount === 1 ? "1 blocked account" : `${blockedCount} blocked accounts`,
    onSwitchChange: (key: (typeof PRIVACY_SWITCHES)[number]["key"], checked: boolean) =>
      update.mutate({ [key]: checked }),
    onWallAudienceChange: (audience: WallAudience) => updateWall.mutate({ audience }),
    onDmAudienceChange: (dmAudience: DmAudience) => update.mutate({ dmAudience }),
  };
}
