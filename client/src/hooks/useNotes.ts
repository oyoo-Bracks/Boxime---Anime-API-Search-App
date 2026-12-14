import {
  getNotes,
  addNote,
  updateNote,
  deleteNote,
  type Note,
} from "../api/notes";
import { fetchAnimeByIds } from "../api/anilist";
import type { AniListAnime } from "../types/anime";
import { useState, useCallback, useEffect, useRef } from "react";
import { useNotificationContext } from "../context/notification/useNotificationContext";

export type NoteWithAnime = Note & {
  anime: AniListAnime | null;
};

export function useNotes(userId: number | null) {
  const { showNotification } = useNotificationContext();
  const [notes, setNotes] = useState<NoteWithAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const animeCache = useRef(new Map<number, AniListAnime>());

  const getNotesWithAnime = useCallback(async () => {
    const result = await getNotes();

    const animeIds = [
      ...new Set(
        result
          .map((note) => note.anime_id)
          .filter((animeId): animeId is number => animeId !== null),
      ),
    ];

    const missingAnimeIds = animeIds.filter(
      (animeId) => !animeCache.current.has(animeId),
    );

    if (missingAnimeIds.length > 0) {
      const animeResults = await fetchAnimeByIds(missingAnimeIds);

      animeResults.forEach((anime) => {
        animeCache.current.set(anime.id, anime);
      });
    }

    return result.map((note) => ({
      ...note,
      anime:
        note.anime_id !== null
          ? (animeCache.current.get(note.anime_id) ?? null)
          : null,
    }));
  }, []);

  const refreshNotes = useCallback(async () => {
    try {
      const result = await getNotesWithAnime();
      setNotes(result);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to refresh notes.",
      );
      showNotification("Failed to refresh notes.", "error");
    }
  }, [getNotesWithAnime, showNotification]);

  const fetchNotes = useCallback(async () => {
    if (userId === null) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await refreshNotes();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to fetch notes.",
      );
      showNotification("Failed to fetch notes.", "error");
    } finally {
      setIsLoading(false);
    }
  }, [userId, refreshNotes, showNotification]);

  const createNote = useCallback(
    async (content: string, animeId: number | null) => {
      try {
        const operationKey = `boxime:pending-note:${userId}:${animeId}:${content.trim()}`;

        let idempotencyKey = sessionStorage.getItem(operationKey);

        if (!idempotencyKey) {
          idempotencyKey = crypto.randomUUID();
          sessionStorage.setItem(operationKey, idempotencyKey);
        }

        setError(null);
        setIsMutating(true);

        await addNote(animeId, content, idempotencyKey);

        sessionStorage.removeItem(operationKey);

        showNotification("Note added successfully.", "success");
        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to add note.",
        );

        showNotification("Failed to add note.", "error");
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [userId, refreshNotes, showNotification],
  );

  const editNote = useCallback(
    async (noteId: number, content: string, animeId: number | null) => {
      setError(null);
      setIsMutating(true);

      try {
        await updateNote(noteId, content, animeId);
        showNotification("Note updated successfully.", "success");
        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to update note.",
        );
        showNotification("Failed to update note.", "error");
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [refreshNotes, showNotification],
  );

  const removeNote = useCallback(
    async (noteId: number) => {
      setError(null);
      setIsMutating(true);

      try {
        await deleteNote(noteId);
        showNotification("Note deleted successfully.", "success");

        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to delete note.",
        );
        showNotification("Failed to delete note.", "error");
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [refreshNotes, showNotification],
  );

  useEffect(() => {
    let isActive = true;

    async function loadNotes() {
      if (userId === null) {
        setNotes([]);
        setIsLoading(false);
        setError(null);
        setLoadedUserId(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await getNotesWithAnime();

        if (isActive) {
          setNotes(result);
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error ? error.message : "Failed to fetch notes.",
          );

          showNotification("Could not load your notes.", "error");
        }
      } finally {
        if (isActive) {
          setLoadedUserId(userId);
          setIsLoading(false);
        }
      }
    }

    void loadNotes();

    return () => {
      isActive = false;
    };
  }, [userId, getNotesWithAnime, showNotification]);

  const isNotesLoading =
    userId !== null && (isLoading || loadedUserId !== userId);

  return {
    notes,
    isLoading: isNotesLoading,
    isMutating,
    error,
    setError,
    fetchNotes,
    createNote,
    editNote,
    removeNote,
  };
}
