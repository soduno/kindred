import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { realtimeClient } from "@/config/api-client";
import { LOGIN_PATH } from "@/constants/auth/auth.constants";
import { useApi } from "@/hooks/api/use-api";
import { useSession } from "@/hooks/auth/use-session";

/**
 * Restores the session from the refresh cookie and sends anyone without one to the login page.
 * While signed in, the realtime socket is open.
 */
export function useSessionGate() {
  const client = useApi();
  const router = useRouter();
  const signedIn = useSession() !== null;

  useEffect(() => {
    if (signedIn) return;
    void client.refresh().then((session) => {
      if (!session) router.replace(LOGIN_PATH);
    });
  }, [signedIn, client, router]);

  useEffect(() => {
    if (!signedIn) return;
    realtimeClient.start();
    return () => realtimeClient.stop();
  }, [signedIn]);

  return { ready: signedIn };
}
