import type { AccountDto, SessionDto, UserSettings } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";
import type { SettingsPatch } from "@/types/settings";

export function fetchSettings(client: ApiClient): Promise<UserSettings> {
  return client.call("GET", "/me/settings");
}

export function updateSettings(client: ApiClient, patch: SettingsPatch): Promise<UserSettings> {
  return client.call("PATCH", "/me/settings", patch);
}

/** Name, handle, email, bio and when the password last changed. */
export function fetchAccount(client: ApiClient): Promise<AccountDto> {
  return client.call("GET", "/me/account");
}

/** The devices I'm logged in on, this one marked current. */
export function fetchSessions(client: ApiClient): Promise<SessionDto[]> {
  return client.call("GET", "/me/sessions");
}

/** Logs that device out. */
export function endSession(client: ApiClient, sessionId: string): Promise<void> {
  return client.call("DELETE", `/me/sessions/${sessionId}`);
}
