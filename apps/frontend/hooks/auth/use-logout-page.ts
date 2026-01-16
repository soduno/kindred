import { useEffect, useRef } from "react";
import { useLogout } from "@/hooks/auth/use-logout";

/** Opening /logout logs out once (even when React runs the effect twice in development). */
export function useLogoutPage() {
  const { mutate: logout } = useLogout();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    logout();
  }, [logout]);

  return { title: "Logging out…", text: "See you soon." };
}
