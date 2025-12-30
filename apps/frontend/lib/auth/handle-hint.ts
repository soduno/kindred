import { HANDLE_RULE } from "@/constants/auth/auth.constants";
import type { HandleStatus } from "@/types/auth";
import type { FieldHint } from "@/types/ui";

export function handleHint(status: HandleStatus, handle: string): FieldHint {
  switch (status) {
    case "empty":
      return { message: HANDLE_RULE, tone: "muted" };
    case "invalid":
      return { message: `Use ${HANDLE_RULE}`, tone: "error" };
    case "valid":
      return { message: `Your profile will be @${handle}`, tone: "muted" };
  }
}
