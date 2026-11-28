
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

export type NoteWithAnime = Note & {
  anime: AniListAnime | null;
};

export function useNotes(userId: number | null) {
  const [notes, setNotes] = useState<NoteWithAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
    const result = await getNotesWithAnime();
    setNotes(result);
  }, [getNotesWithAnime]);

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
    } finally {
      setIsLoading(false);
    }
  }, [userId, refreshNotes]);

  const createNote = useCallback(
    async (content: string, animeId: number | null) => {
      setError(null);
      setIsMutating(true);

      try {
        await addNote(animeId, content);
        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to add note.",
        );
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [refreshNotes],
  );

  const editNote = useCallback(
    async (noteId: number, content: string, animeId: number | null) => {
      setError(null);
      setIsMutating(true);

      try {
        await updateNote(noteId, content, animeId);
        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to update note.",
        );
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [refreshNotes],
  );

  const removeNote = useCallback(
    async (noteId: number) => {
      setError(null);
      setIsMutating(true);

      try {
        await deleteNote(noteId);
        await refreshNotes();
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to delete note.",
        );
        throw error;
      } finally {
        setIsMutating(false);
      }
    },
    [refreshNotes],
  );

  useEffect(() => {
    let isActive = true;

    async function loadNotes() {
      if (userId === null) {
        setNotes([]);
        setIsLoading(false);
        setError(null);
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
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadNotes();

    return () => {
      isActive = false;
    };
  }, [userId, getNotesWithAnime]);

  return {
    notes,
    isLoading,
    isMutating,
    error,
    setError,
    fetchNotes,
    createNote,
    editNote,
    removeNote,
  };
}
