import { describe, it, expect } from "vitest";
import { noteDraft } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("noteDraft", () => {
  it("cannot save an empty box", () => {
    const draft = noteDraft("   \n ", null);
    expect(draft.empty).toBe(true);
    expect(draft.canSave).toBe(false);
    expect(draft.length).toBe(0);
  });

  it("can save a first note", () => {
    const draft = noteDraft("Generics are like function arguments", null);
    expect(draft).toEqual({
      length: 36,
      max: MAX_NOTE_LENGTH,
      empty: false,
      tooLong: false,
      unchanged: false,
      canSave: true,
    });
  });

  it("counts characters the way the server will save them, trimmed", () => {
    expect(noteDraft("  abc  ", null).length).toBe(3);
  });

  it("treats the saved body as unchanged, ignoring surrounding whitespace", () => {
    const draft = noteDraft("my note\n", "my note");
    expect(draft.unchanged).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("can save an edit to a saved note", () => {
    const draft = noteDraft("my note, edited", "my note");
    expect(draft.unchanged).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("allows a note of exactly the maximum length", () => {
    const draft = noteDraft("a".repeat(MAX_NOTE_LENGTH), null);
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("refuses a note over the maximum length", () => {
    const draft = noteDraft("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
  });

  it("treats a saved body with trailing whitespace as unchanged", () => {
    expect(noteDraft("my note", "my note\n").unchanged).toBe(true);
  });

  it("treats an empty box with no saved note as unchanged", () => {
    expect(noteDraft("", null).unchanged).toBe(true);
  });
});
