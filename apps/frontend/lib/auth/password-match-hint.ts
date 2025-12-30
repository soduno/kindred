import type { FieldHint } from "@/types/ui";

export function passwordMatchHint(password: string, repeated: string): FieldHint | null {
  if (!repeated) {
    return null;
  }
  if (repeated === password) {
    return { message: "Passwords match", tone: "success" };
  }
  return { message: "Passwords don't match", tone: "error" };
}
