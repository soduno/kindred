import type { MediaDto } from "@some/contracts";
import type { ApiClient } from "@/lib/api/api-client";

/** Uploads one image; the API stores it resized as WebP and answers with its id and URL. */
export function uploadMedia(client: ApiClient, file: File): Promise<MediaDto> {
  const form = new FormData();
  form.append("file", file);
  return client.call("POST", "/media", form);
}
