import { useState } from "react";
import { useNotesContext } from "../../context/notes/useNotesContext";

type AddNoteFormProps = {
  onSubmit: (content: string) => Promise<void>;
  initialContent?: string;
  submitLabel?: string;
  error: string | null;
};

export function AddNotesForm({
  onSubmit,
  initialContent = "",
  submitLabel = "Save Note",
  error,
}: AddNoteFormProps) {
  const [content, setContent] = useState(initialContent);
  const {  isMutating, isLoading } = useNotesContext();
  const hasUnsavedChanges = content.trim() !== initialContent.trim();

  return (
    <form
      className="add-note-form"
      onSubmit={async (event) => {
        event.preventDefault();

        if (!content.trim()) {
          return;
        }

        await onSubmit(content.trim());
        setContent("");
      }}
    >
      <div className="textarea-container">
        <textarea
          id="note-content"
          name="content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your note..."
          aria-label="Note content"
        />
      </div>

      <div className="error-message-and-submit-button-container">
        <div className="view-note-error-container">
          {error && (
            <p className="view-note-error" role="alert">
              {error}
            </p>
          )}
        </div>

        <button disabled={!content.trim() || isMutating || isLoading || !hasUnsavedChanges} type="submit">
          {isMutating ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
