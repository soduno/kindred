import type { Session } from "@some/contracts";
import { useSyncExternalStore } from "react";
import { sessionStore } from "@/config/api-client";

const NO_SESSION_ON_SERVER = () => null;

export function useSession(): Session | null {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get, NO_SESSION_ON_SERVER);
}
