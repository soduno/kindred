import { DEMO_HANDLES, type DemoLoginInput } from "@some/contracts";

export function isDemoHandle(handle: string): handle is DemoLoginInput["handle"] {
  return (DEMO_HANDLES as readonly string[]).includes(handle);
}
