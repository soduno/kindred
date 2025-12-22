import { API_URL, REALTIME_URL } from "@/config/env";
import { ApiClient } from "@/lib/api/api-client";
import { SessionStore } from "@/lib/auth/session-store";
import { RealtimeClient } from "@/lib/realtime/realtime-client";

export const sessionStore = new SessionStore();
export const apiClient = new ApiClient(API_URL, sessionStore);
export const realtimeClient = new RealtimeClient(REALTIME_URL, {
  token: () => sessionStore.get()?.accessToken ?? null,
  refresh: () => apiClient.refresh(),
});
