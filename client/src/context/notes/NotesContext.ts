import { createContext } from "react";
import type { Note } from "../../api/notes";

type NotesContextType = {
  notes: Note[];
  isLoading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
};

export const NotesContext = createContext<NotesContextType | null>(null);