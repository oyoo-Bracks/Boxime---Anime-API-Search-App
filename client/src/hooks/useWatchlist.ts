
import { useEffect, useState, useMemo } from "react";
import type { AniListAnime, WatchlistSortOptions } from "../types/anime";
import { sortWatchlistAnime } from "../utils/sortAnime";
import { useNotificationContext } from "../context/notification/useNotificationContext";

import { fetchAnimeByIds } from "../api/anilist";
import {
  getWatchList,
  addAnimeToWatchlist as addAnimeToWatchlistApi,
  removeAnimeFromWatchlist as removeAnimeFromWatchlistApi,
  editAnimeWatchlistEntry as editAnimeWatchlistEntryApi,
  type WatchlistEntry,
} from "../api/watchlist";

export function useWatchlist(
  userId: number | null,
  sortOption: WatchlistSortOptions,
) {
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [animeWatchlist, setAnimeWatchlist] = useState<AniListAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const { showNotification } = useNotificationContext();

  async function addToWatchlist(anime: AniListAnime) {
    const storageKey = `boxime:pending-watchlist:${userId}:${anime.id}`;

    try {
      let idempotencyKey = sessionStorage.getItem(storageKey);

      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();
        sessionStorage.setItem(storageKey, idempotencyKey);
      }

      const newEntry = await addAnimeToWatchlistApi(
        anime.id,
        idempotencyKey,
      );

      sessionStorage.removeItem(storageKey);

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
        setLoadedUserId(null);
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

          showNotification("Could not load your watchlist.", "error");
        }
      } finally {
        if (isActive) {
          setLoadedUserId(userId);
          setIsLoading(false);
        }
      }
    }

    void loadWatchlist();

    return () => {
      isActive = false;
    };
  }, [userId, showNotification]);

  const isWatchlistLoading =
    userId !== null && (isLoading || loadedUserId !== userId);

  const statusByAnimeId = useMemo(
    () => new Map(entries.map((entry) => [entry.anime_id, entry.status])),
    [entries],
  );

  console.log("useWatchlist rendered with animeWatchlist:", animeWatchlist);

  const watchingAnime = useMemo(
    () =>
      sortWatchlistAnime(
        animeWatchlist.filter(
          (anime) => statusByAnimeId.get(anime.id) === "WATCHING",
        ),
        entries,
        sortOption,
      ),
    [animeWatchlist, statusByAnimeId, sortOption, entries],
  );

  const completedAnime = useMemo(
    () =>
      sortWatchlistAnime(
        animeWatchlist.filter(
          (anime) => statusByAnimeId.get(anime.id) === "COMPLETED",
        ),
        entries,
        sortOption,
      ),
    [animeWatchlist, statusByAnimeId, sortOption, entries],
  );

  const planningAnime = useMemo(
    () =>
      sortWatchlistAnime(
        animeWatchlist.filter(
          (anime) => statusByAnimeId.get(anime.id) === "PLANNING",
        ),
        entries,
        sortOption,
      ),
    [animeWatchlist, statusByAnimeId, sortOption, entries],
  );

  const pausedAnime = useMemo(
    () =>
      sortWatchlistAnime(
        animeWatchlist.filter(
          (anime) => statusByAnimeId.get(anime.id) === "PAUSED",
        ),
        entries,
        sortOption,
      ),
    [animeWatchlist, statusByAnimeId, sortOption, entries],
  );

  const droppedAnime = useMemo(
    () =>
      sortWatchlistAnime(
        animeWatchlist.filter(
          (anime) => statusByAnimeId.get(anime.id) === "DROPPED",
        ),
        entries,
        sortOption,
      ),
    [animeWatchlist, statusByAnimeId, sortOption, entries],
  );

  const allAnime = useMemo(
    () => sortWatchlistAnime(animeWatchlist, entries, sortOption),
    [animeWatchlist, entries, sortOption],
  );

  return {
    entries,
    animeWatchlist,
    isLoading: isWatchlistLoading,
    error,
    setError,
    updateError,
    setUpdateError,
    addToWatchlist,
    removeFromWatchlist,
    editWatchlistEntry,
    watchingAnime,
    completedAnime,
    planningAnime,
    pausedAnime,
    droppedAnime,
    allAnime,
  };
}
