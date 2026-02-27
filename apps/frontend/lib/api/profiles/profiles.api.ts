import type { PublicProfileDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** 404 when nobody has the handle. */
export function fetchProfile(client: ApiClient, handle: string): Promise<PublicProfileDto> {
  return client.call("GET", `/users/by-handle/${encodeURIComponent(handle)}`);
}
