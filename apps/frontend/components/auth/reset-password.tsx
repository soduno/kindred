import { Suspense } from "react";
import { ResetPasswordFlow } from "@/components/auth/reset-password-flow";

/** The token comes from the URL, so the flow renders on the client inside its own Suspense boundary. */
export function ResetPassword() {
  return (
    <Suspense>
      <ResetPasswordFlow />
    </Suspense>
  );
}
