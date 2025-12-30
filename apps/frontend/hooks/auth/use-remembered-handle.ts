import { useSyncExternalStore } from "react";
import { readRememberedHandle, subscribeRememberedHandle } from "@/lib/auth/remembered-handle";

/** The username saved by "Remember me"; empty on the server, where there is no localStorage. */
export function useRememberedHandle(): string {
  return useSyncExternalStore(subscribeRememberedHandle, readRememberedHandle, () => "");
}
