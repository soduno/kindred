"use client";

import type { ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { useDialog } from "@/hooks/dom/use-dialog";
import "@/scss/components/ui/dialog.scss";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ open, title, onClose, children }: DialogProps) {
  const ref = useDialog(open);

  return (
    <dialog ref={ref} className="dialog" aria-label={title} onClose={onClose}>
      <header className="dialog_head">
        <h2 className="dialog_title">{title}</h2>
        <IconButton icon="close" aria-label="Close" onClick={onClose} />
      </header>
      <div className="dialog_body">{open && children}</div>
    </dialog>
  );
}
