import { createContext } from "react";
import type { NoteWithAnime } from "../../hooks/useNotes";

type NotesContextType = {
  notes: NoteWithAnime[];
  isLoading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
};

export const NotesContext = createContext<NotesContextType | null>(null);