import { useState } from "react";
import { useFetcher } from "react-router";
import { Check, Lock, NotebookPen } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import { noteDraft, type NoteDraft } from "~/modules/lesson-notes";

/**
 * The Student's private Note on a Lesson. Laid out like the Questions &
 * Discussion card further down the page, so the two read as one system.
 */
export function LessonNote({
  note,
}: {
  note: { body: string; updatedAt: string } | null;
}) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [body, setBody] = useState(note?.body ?? "");
  const isSaving = fetcher.state !== "idle";
  const draft = noteDraft(body, note?.body ?? null);

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <NoteHeader />

        <fetcher.Form method="post" className="space-y-2">
          <input type="hidden" name="intent" value="save-note" />
          <Textarea
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Jot down what you want to remember from this lesson..."
            aria-label="Your notes"
            className="min-h-32 resize-y"
          />

          <NoteFooter
            draft={draft}
            isSaving={isSaving}
            error={fetcher.data?.error}
            savedAt={note?.updatedAt ?? null}
          />

          <p className="text-xs text-muted-foreground">
            Only you can see your notes. Find them all on your Saved page.
          </p>
        </fetcher.Form>
      </CardContent>
    </Card>
  );
}

function NoteHeader() {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <NotebookPen className="size-5 text-primary" />
        <h2 className="text-xl font-semibold">Your Notes</h2>
      </div>
      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
        <Lock className="size-3" />
        Private
      </span>
    </div>
  );
}

function NoteFooter({
  draft,
  isSaving,
  error,
  savedAt,
}: {
  draft: NoteDraft;
  isSaving: boolean;
  error: string | undefined;
  savedAt: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <Button type="submit" size="sm" disabled={isSaving || !draft.canSave}>
        {isSaving ? "Saving..." : "Save note"}
      </Button>

      <NoteStatus error={error} savedAt={savedAt} unchanged={draft.unchanged} />

      <span
        className={cn(
          "ml-auto text-xs",
          draft.tooLong ? "text-destructive" : "text-muted-foreground"
        )}
      >
        {draft.length} / {draft.max}
      </span>
    </div>
  );
}

function NoteStatus({
  error,
  savedAt,
  unchanged,
}: {
  error: string | undefined;
  savedAt: string | null;
  unchanged: boolean;
}) {
  if (error) return <span className="text-xs text-destructive">{error}</span>;
  if (!savedAt) return null;
  if (!unchanged) {
    return (
      <span className="text-xs text-muted-foreground">Unsaved changes</span>
    );
  }
  return (
    <span
      suppressHydrationWarning
      className="inline-flex items-center gap-1 text-xs text-muted-foreground"
    >
      <Check className="size-3.5 text-green-600" />
      Saved {formatRelativeTime(savedAt)}
    </span>
  );
}
