import { useEffect, useRef, useState } from "react";
import type { NoteWithAnime } from "./useNotes";

export function useNotesModal() {
  const [selectedNote, setSelectedNote] = useState<NoteWithAnime | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  function openNotesModal(note: NoteWithAnime, element: HTMLElement) {
    lastFocusedElement.current = element;
    setSelectedNote(note);
  }

  function closeNotesModal() {
    setSelectedNote(null);
  }

  useEffect(() => {
    if (selectedNote === null) {
      lastFocusedElement.current?.focus();
    }
  }, [selectedNote]);

  useEffect(() => {
    if (!selectedNote) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeNotesModal();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedNote]);

  useEffect(() => {
    if (!selectedNote) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedNote]);

  return {
    selectedNote,
    openNotesModal,
    closeNotesModal,
    modalRef,
  };
}
