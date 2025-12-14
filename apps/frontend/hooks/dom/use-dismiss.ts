import { type RefObject, useEffect, useEffectEvent } from "react";

/** Calls onDismiss on Escape or a pointer press outside `ref` while `active`. */
export function useDismiss(ref: RefObject<HTMLElement | null>, onDismiss: () => void, active: boolean) {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!active) return;

    function handlePointer(event: PointerEvent) {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) dismiss();
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") dismiss();
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [active, ref]);
}
