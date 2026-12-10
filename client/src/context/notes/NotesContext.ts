import { createContext } from "react";
import type { NoteWithAnime } from "../../hooks/useNotes";

type NotesContextType = {
  notes: NoteWithAnime[];
  isLoading: boolean;
  error: string | null;
  fetchNotes: () => Promise<void>;
  isMutating: boolean;
  setError: (error: string | null) => void;

  createNote: (content: string, animeId: number | null) => Promise<void>;
  editNote: (
    noteId: number,
    content: string,
    animeId: number | null,
  ) => Promise<void>;
  removeNote: (noteId: number) => Promise<void>;
};

export const NotesContext = createContext<NotesContextType | null>(null);