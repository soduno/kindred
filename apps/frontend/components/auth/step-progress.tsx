import type { ForgotPasswordStep } from "@/types/auth";
import "@/scss/components/auth/step-progress.scss";

interface StepProgressProps {
  steps: ForgotPasswordStep[];
  current: ForgotPasswordStep;
  label: string;
}

export function StepProgress({ steps, current, label }: StepProgressProps) {
  return (
    <div className="step_progress">
      <p className="step_progress_label" aria-live="polite">
        {label}
      </p>
      <div className="step_progress_dots" aria-hidden="true">
        {steps.map((step) => (
          <span key={step} className="step_progress_dot" data-done={step <= current} />
        ))}
      </div>
    </div>
  );
}
