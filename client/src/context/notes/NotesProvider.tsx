import type { ReactNode } from "react";
import { NotesContext } from "./NotesContext";
import { useNotes } from "../../hooks/useNotes";

type NotesProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function NotesProvider({ children, userId }: NotesProviderProps) {
  const notesData = useNotes(userId);

  return (
    <NotesContext.Provider value={notesData}>
      {children}
    </NotesContext.Provider>
  );
}