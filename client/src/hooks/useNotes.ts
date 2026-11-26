import { useState, useCallback, useEffect } from "react";
import { getNotes, type Note } from "../api/notes";

export function useNotes(userId: number | null) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = useCallback(async () => {
    if (userId === null) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getNotes();
      setNotes(result);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to fetch notes.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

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
        const result = await getNotes();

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
  }, [userId]);

  return {
    notes,
    isLoading,
    error,
    fetchNotes,
  };
}
