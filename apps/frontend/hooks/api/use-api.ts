import { apiClient } from "@/config/api-client";
import type { ApiClient } from "@/lib/api/api-client";

export function useApi(): ApiClient {
  return apiClient;
}
