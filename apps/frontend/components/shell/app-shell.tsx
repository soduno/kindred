"use client";

import type { ReactNode } from "react";
import { QuickChat } from "@/components/quick-chat/quick-chat";
import { Sidebar } from "@/components/shell/sidebar";
import "@/scss/components/shell/app-shell.scss";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app_shell">
      <div className="app_shell_rail">
        <Sidebar />
      </div>
      <div className="app_shell_main">{children}</div>
      <QuickChat />
    </div>
  );
}
