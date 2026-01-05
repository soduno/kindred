import { Suspense } from "react";
import { ActivateAccountFlow } from "@/components/auth/activate-account-flow";

/** The token comes from the URL, so the flow renders on the client inside its own Suspense boundary. */
export function ActivateAccount() {
  return (
    <Suspense>
      <ActivateAccountFlow />
    </Suspense>
  );
}
