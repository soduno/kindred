import type { AccountBody, AccountDto, ProfileDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** The signed-in user's profile card: name, bio, location and counts. */
export function fetchMe(client: ApiClient): Promise<ProfileDto> {
  return client.call("GET", "/me");
}

export function updateAccount(client: ApiClient, change: Partial<AccountBody>): Promise<AccountDto> {
  return client.call("PATCH", "/me/account", change);
}
