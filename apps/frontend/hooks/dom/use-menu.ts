import { useId, useRef, useState } from "react";
import { useDismiss } from "@/hooks/dom/use-dismiss";

export function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useDismiss(ref, () => setOpen(false), open);

  return {
    ref,
    open,
    menuId,
    toggle: () => setOpen((value) => !value),
    close: () => setOpen(false),
  };
}
