import { useEffect, useState } from "react";

import { fetchAnimeByIds } from "../api/anilist";
import {
  getWatchList,
  addAnimeToWatchlist as addAnimeToWatchlistApi,
  removeAnimeFromWatchlist as removeAnimeFromWatchlistApi,
  editAnimeWatchlistEntry as editAnimeWatchlistEntryApi,
  type WatchlistEntry,
} from "../api/watchlist";
import type { AniListAnime } from "../types/anime";

export function useWatchlist(userId: number | null) {
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [animeWatchlist, setAnimeWatchlist] = useState<AniListAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  async function addToWatchlist(anime: AniListAnime) {
    try {
      const newEntry = await addAnimeToWatchlistApi(anime.id);

      setEntries((currentEntries) =>
        currentEntries.some((entry) => entry.anime_id === anime.id)
          ? currentEntries
          : [...currentEntries, newEntry],
      );

      setAnimeWatchlist((currentAnime) =>
        currentAnime.some((item) => item.id === anime.id)
          ? currentAnime
          : [...currentAnime, anime],
      );

      setUpdateError(null);
    } catch (error) {
      setUpdateError(
        error instanceof Error
          ? error.message
          : "Could not add anime to your watchlist.",
      );

      throw error;
    }
  }

  async function removeFromWatchlist(animeId: number) {
    try {
      await removeAnimeFromWatchlistApi(animeId);

      setEntries((currentEntries) =>
        currentEntries.filter((entry) => entry.anime_id !== animeId),
      );

      setAnimeWatchlist((currentAnime) =>
        currentAnime.filter((anime) => anime.id !== animeId),
      );

      setUpdateError(null);
    } catch (error) {
      setUpdateError(
        error instanceof Error
          ? error.message
          : "Could not remove anime from your watchlist.",
      );

      throw error;
    }
  }

  async function editWatchlistEntry(
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) {
    try {
      const updatedEntry = await editAnimeWatchlistEntryApi(
        animeId,
        status,
        progress,
      );

      setEntries((currentEntries) =>
        currentEntries.map((entry) =>
          entry.anime_id === updatedEntry.anime_id ? updatedEntry : entry,
        ),
      );

      setUpdateError(null);
    } catch (error) {
      setUpdateError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist entry.",
      );

      throw error;
    }
  }

  useEffect(() => {
    let isActive = true;


    async function loadWatchlist() {
      if (userId === null) {
        setEntries([]);
        setAnimeWatchlist([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const result = await getWatchList();
        const animeIds = result.map((entry) => entry.anime_id);

        const animeDetails =
          animeIds.length > 0 ? await fetchAnimeByIds(animeIds) : [];

        if (isActive) {
          setEntries(result);
          setAnimeWatchlist(animeDetails);
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not load your watchlist.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadWatchlist();

    return () => {
      isActive = false;
    };
  }, [userId]);

  // Derived anime lists
  const watchingAnime = animeWatchlist.filter((anime) =>
    entries.some(
      (entry) => entry.anime_id === anime.id && entry.status === "WATCHING",
    ),
  );

  const completedAnime = animeWatchlist.filter((anime) =>
    entries.some(
      (entry) => entry.anime_id === anime.id && entry.status === "COMPLETED",
    ),
  );

  const planningAnime = animeWatchlist.filter((anime) =>
    entries.some(
      (entry) => entry.anime_id === anime.id && entry.status === "PLANNING",
    ),
  );

  const pausedAnime = animeWatchlist.filter((anime) =>
    entries.some(
      (entry) => entry.anime_id === anime.id && entry.status === "PAUSED",
    ),
  );

  const droppedAnime = animeWatchlist.filter((anime) =>
    entries.some(
      (entry) => entry.anime_id === anime.id && entry.status === "DROPPED",
    ),
  );

  return {
    entries,
    animeWatchlist,
    isLoading,
    error,
    updateError,
    addToWatchlist,
    removeFromWatchlist,
    editWatchlistEntry,
    watchingAnime,
    completedAnime,
    planningAnime,
    pausedAnime,
    droppedAnime,
  };
}
