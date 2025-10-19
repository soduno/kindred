import type { UserSettings } from "@some/contracts";

/** Any top-level subset; the nested groups come whole. */
export type SettingsPatch = Partial<Omit<UserSettings, "blockedCount">>;
