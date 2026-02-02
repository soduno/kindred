import { useEffect } from "react";
import { realtimeClient } from "@/config/api-client";

/** Keeps the reaction counts of these posts live while they're on screen. */
export function useWatchPosts(postIds: string[]) {
  const key = postIds.join(",");

  useEffect(() => {
    const ids = key ? key.split(",") : [];
    realtimeClient.watchPosts(ids);
    return () => realtimeClient.unwatchPosts(ids);
  }, [key]);
}
