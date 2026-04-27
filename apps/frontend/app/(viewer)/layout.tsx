import type { ReactNode } from "react";
import { SessionGate } from "@/components/auth/session-gate";

/** Full-screen pages (the stories viewer) render without the app shell. */
export default function ViewerLayout({ children }: { children: ReactNode }) {
  return <SessionGate>{children}</SessionGate>;
}
