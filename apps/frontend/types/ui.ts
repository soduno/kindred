export type HintTone = "muted" | "success" | "error";

export interface FieldHint {
  message: string;
  tone: HintTone;
}
