"use client";

import type { ReactNode } from "react";
import { useSessionGate } from "@/hooks/auth/use-session-gate";

/** Renders the signed-in pages only once there is a session; until then the canvas stays empty. */
export function SessionGate({ children }: { children: ReactNode }) {
  const gate = useSessionGate();
  return gate.ready ? children : null;
}
