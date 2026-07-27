"use client";

import { FormError } from "@/components/ui/form-error";
import { GhostButton } from "@/components/ui/ghost-button";
import { useDemoLoginButtons } from "@/hooks/auth/use-demo-login-buttons";
import "@/scss/components/auth/demo-login-buttons.scss";

export function DemoLoginButtons() {
  const demo = useDemoLoginButtons();
  if (!demo.visible) return null;

  return (
    <section className="demo_login_buttons" aria-label="Demo login">
      <p className="demo_login_buttons_title">Or look around as a demo user</p>
      <div className="demo_login_buttons_row">
        {demo.buttons.map((button) => (
          <GhostButton
            key={button.handle}
            title={`Log in as ${button.name}`}
            disabled={demo.busy}
            onClick={() => demo.logInAs(button.handle)}
          >
            {button.label}
          </GhostButton>
        ))}
      </div>
      <FormError message={demo.error} />
    </section>
  );
}
