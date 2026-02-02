import type { ServerEvent } from "@some/contracts";
import { useEffect, useEffectEvent } from "react";
import { realtimeClient } from "@/config/api-client";

type EventOf<T extends ServerEvent["type"]> = Extract<ServerEvent, { type: T }>;

/** Runs `handler` for every live event of `type`. Each type has exactly one listener in the app. */
export function useRealtimeEvent<T extends ServerEvent["type"]>(type: T, handler: (event: EventOf<T>) => void) {
  const onEvent = useEffectEvent(handler);

  useEffect(
    () =>
      realtimeClient.subscribe((event) => {
        if (event.type === type) onEvent(event as EventOf<T>);
      }),
    [type],
  );
}
