import { useState } from "react";

type AddNoteFormProps = {
  onSubmit: (content: string) => Promise<void>;
};

export function AddNotesForm({ onSubmit }: AddNoteFormProps) {
  const [content, setContent] = useState("");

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
      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="Write your note..."
        aria-label="Note content"
      />

      <button type="submit">Save Note</button>
    </form>
  );
}
