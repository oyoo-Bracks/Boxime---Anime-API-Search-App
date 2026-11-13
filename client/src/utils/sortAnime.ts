
import type { AniListAnime, BoximeSortOptions } from "../types/anime";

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
