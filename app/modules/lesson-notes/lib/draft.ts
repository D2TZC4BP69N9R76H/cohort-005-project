import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraft = {
  /** Characters that will be saved: the server trims before it counts. */
  length: number;
  max: number;
  empty: boolean;
  tooLong: boolean;
  /** The draft matches what is already saved, so saving would change nothing. */
  unchanged: boolean;
  canSave: boolean;
};

export function describeDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  const trimmed = draft.trim();
  const length = trimmed.length;
  const empty = length === 0;
  const tooLong = length > MAX_NOTE_LENGTH;
  const unchanged = trimmed === (savedBody ?? "").trim();

  return {
    length,
    max: MAX_NOTE_LENGTH,
    empty,
    tooLong,
    unchanged,
    canSave: !empty && !tooLong && !unchanged,
  };
}
