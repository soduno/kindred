import type { DmAudience, UserSettings } from "@some/contracts";

export type { DmAudience, UserSettings };

export type SettingsSection = "account" | "privacy" | "notifications" | "feed" | "security";

export type NotificationSettings = UserSettings["notifications"];

export type FeedSettings = UserSettings["feed"];

/** The fields of PATCH /me/settings; nested groups replace as a whole. */
export type SettingsPatch = Partial<Omit<UserSettings, "blockedCount">>;

export interface AccountDetails {
  name: string;
  handle: string;
  email: string;
  bio: string;
}

export interface ActiveSession {
  id: string;
  name: string;
  meta: string;
  current: boolean;
}
