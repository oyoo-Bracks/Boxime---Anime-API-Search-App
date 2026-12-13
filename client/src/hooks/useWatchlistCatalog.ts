import { useMemo } from "react";
import type { AniListAnime, BoximeFormatOptions } from "../types/anime";

type UseWatchlistCatalogOptions = {
  anime: AniListAnime[];
  query: string;
  formats: BoximeFormatOptions[];
  genres: string[];
  
};

const formatMap: Record<BoximeFormatOptions, string> = {
  series: "TV",
  tv_short: "TV_SHORT",
  movie: "MOVIE",
  ova: "OVA",
  ona: "ONA",
  special: "SPECIAL",
};

export function useWatchlistCatalog({
  anime,
  query,
  formats,
  genres,
}: UseWatchlistCatalogOptions) {
  const filteredAnime = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return anime.filter((item) => {
      const englishTitle = item.title.english?.toLowerCase() ?? "";
      const romajiTitle = item.title.romaji.toLowerCase();

      const matchesQuery =
        !normalizedQuery ||
        englishTitle.includes(normalizedQuery) ||
        romajiTitle.includes(normalizedQuery);

      const matchesFormat =
        formats.length === 0 ||
        formats.some((format) => item.format === formatMap[format]);

      const matchesGenre =
        genres.length === 0 ||
        genres.some((genre) => item.genres?.includes(genre));

      return matchesQuery && matchesFormat && matchesGenre;
    });
  }, [anime, query, formats, genres]);

  return { filteredAnime };
}
