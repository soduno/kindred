import type { IconName } from "@/components/ui/icon.constants";
import type { AvatarTone } from "@/types/people";
import type { DmAudience, FeedSettings, NotificationSettings, SettingsSection, UserSettings } from "@/types/settings";
import type { WallAudience } from "@/types/wall";

export const SETTINGS_SECTIONS: { id: SettingsSection; label: string; icon: IconName }[] = [
  { id: "account", label: "Account", icon: "user" },
  { id: "privacy", label: "Privacy", icon: "shield" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "feed", label: "Feed", icon: "list" },
  { id: "security", label: "Security", icon: "lock" },
];

type PrivacySwitchKey = keyof Pick<UserSettings, "privateAccount" | "showOnline" | "findableByEmail">;

export const PRIVACY_SWITCHES: { key: PrivacySwitchKey; label: string; hint: string; hintWhenOn?: string }[] = [
  {
    key: "privateAccount",
    label: "Private account",
    hint: "Your profile is public. Turn this on to approve new followers first.",
    hintWhenOn: "Only approved followers see your posts and wall. New followers send a request.",
  },
  { key: "showOnline", label: "Show when I'm online", hint: "Others see the green dot on your avatar." },
  {
    key: "findableByEmail",
    label: "Let people find me by email",
    hint: "Your email is never shown, only used for matching.",
  },
];

export const WALL_AUDIENCE_SEGMENTS: { id: WallAudience; label: string }[] = [
  { id: "everyone", label: "Everyone" },
  { id: "followers", label: "Followers" },
  { id: "friends", label: "Friends" },
  { id: "me", label: "Only me" },
];

export const DM_AUDIENCE_SEGMENTS: { id: DmAudience; label: string }[] = [
  { id: "everyone", label: "Everyone" },
  { id: "followers", label: "Followers" },
  { id: "nobody", label: "Nobody" },
];

export const NOTIFICATION_SWITCHES: { key: keyof NotificationSettings; label: string; hint: string }[] = [
  { key: "reactions", label: "Reactions", hint: "When someone reacts to your posts." },
  { key: "replies", label: "Replies and mentions", hint: "When someone replies or @mentions you." },
  { key: "follows", label: "New followers and requests", hint: "Includes follow requests if your account is private." },
  { key: "messages", label: "Direct messages", hint: "New messages and message requests." },
  { key: "emailDigest", label: "Email digest", hint: "A weekly summary to your email." },
];

export const FEED_SWITCHES: { key: keyof FeedSettings; label: string; hint: string }[] = [
  { key: "showReplies", label: "Show replies in Following", hint: "Replies from people you follow." },
  { key: "showReposts", label: "Show reposts", hint: "Posts shared by people you follow." },
  { key: "showSensitive", label: "Show sensitive media", hint: "Blurred by default." },
];

export const AVATAR_TONES: { id: AvatarTone; label: string }[] = [
  { id: "brand", label: "Tomato" },
  { id: "brand-deep", label: "Deep red" },
  { id: "wine", label: "Wine" },
  { id: "rose", label: "Rose" },
  { id: "plum", label: "Plum" },
  { id: "sand", label: "Sand" },
  { id: "steel", label: "Steel" },
];

export const EXPORT_FILE_NAME = "kindred-data.json";

export const MUTED_WORD_MAX = 40;
export const BIO_MAX = 160;
export const SAVED_CONFIRM_MS = 2000;
