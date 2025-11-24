import type { ChangeEvent } from "react";
import { Icon } from "@/components/ui/icon";
import "@/scss/components/ui/file-drop.scss";

interface FileDropProps {
  label: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}

/** A dashed drop area that opens the file picker; the input itself is visually hidden. */
export function FileDrop({ label, hint, accept, multiple = false, onFiles }: FileDropProps) {
  function change(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length > 0) onFiles(files);
    event.target.value = "";
  }

  return (
    <label className="file_drop">
      <input type="file" className="file_drop_input" accept={accept} multiple={multiple} onChange={change} />
      <Icon name="upload" size="md" />
      <span className="file_drop_text">
        <span className="file_drop_label">{label}</span>
        <span className="file_drop_hint">{hint}</span>
      </span>
    </label>
  );
}
