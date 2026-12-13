import type {
  AniListAnime,
  BoximeSortOptions,
  WatchlistSortOptions,
} from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist";

export function sortAnime(
  anime: AniListAnime[],
  sortOption: BoximeSortOptions,
) {
  return anime.toSorted((a, b) => {
    if (sortOption === "score") {
      return (b.averageScore ?? 0) - (a.averageScore ?? 0);
    }

    if (sortOption === "trending") {
      return (b.trending ?? 0) - (a.trending ?? 0);
    }

    if (sortOption === "year") {
      return (b.seasonYear ?? 0) - (a.seasonYear ?? 0);
    }

    if (sortOption === "title") {
      const titleA = a.title.english ?? a.title.romaji;
      const titleB = b.title.english ?? b.title.romaji;

      return titleA.localeCompare(titleB);
    }

    return 0;
  });
}

export function sortWatchlistAnime(
  anime: AniListAnime[],
  entries: WatchlistEntry[],
  sortOption: WatchlistSortOptions,
) {
  if (sortOption === "recentlyAdded") {
    const addedAtByAnimeId = new Map(
      entries.map((entry) => [entry.anime_id, entry.added_at]),
    );

    return anime.toSorted((a, b) => {
      const dateA = new Date(addedAtByAnimeId.get(a.id) ?? 0).getTime();

      const dateB = new Date(addedAtByAnimeId.get(b.id) ?? 0).getTime();

      return dateB - dateA;
    });
  }

  if (sortOption === "recentlyUpdated") {
    const updatedAtByAnimeId = new Map(
      entries.map((entry) => [entry.anime_id, entry.updated_at]),
    );

    return anime.toSorted((a, b) => {
      const dateA = new Date(updatedAtByAnimeId.get(a.id) ?? 0).getTime();

      const dateB = new Date(updatedAtByAnimeId.get(b.id) ?? 0).getTime();

      return dateB - dateA;
    });
  }

  return sortAnime(anime, sortOption);
}
