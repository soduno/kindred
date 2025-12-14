import { useSyncExternalStore } from "react";

function subscribe(): () => void {
  return () => {};
}

function currentHour(): number {
  return new Date().getHours();
}

/** The viewer's local hour, or null while rendering on the server (its clock and timezone differ). */
export function useCurrentHour(): number | null {
  return useSyncExternalStore(subscribe, currentHour, () => null);
}
