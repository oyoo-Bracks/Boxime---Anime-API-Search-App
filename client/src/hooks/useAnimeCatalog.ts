import { useMemo, useState } from "react";
import type {
  AniListAnime,
  BoximeFormatOptions,
  BoximeSortOptions,
} from "../types/anime";

type UseAnimeCatalogOptions = {
  anime: AniListAnime[];
  formats: BoximeFormatOptions[];
  genres: string[];
  sortOption: BoximeSortOptions;
};

const formatMap: Record<BoximeFormatOptions, string> = {
  series: "TV",
  tv_short: "TV_SHORT",
  movie: "MOVIE",
  ova: "OVA",
  ona: "ONA",
  special: "SPECIAL",
};

export function useAnimeCatalog({
  anime,
  formats,
  genres,
  sortOption,
}: UseAnimeCatalogOptions) {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  const animeToDisplay = useMemo(() => {
    const filteredAnime = anime.filter((item) => {
      const matchesFormat =
        formats.length === 0 ||
        formats.some((format) => item.format === formatMap[format]);

      const matchesGenre =
        genres.length === 0 ||
        genres.some((genre) => item.genres?.includes(genre));

      return matchesFormat && matchesGenre;
    });

    return filteredAnime.toSorted((a, b) => {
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
  }, [anime, formats, genres, sortOption]);

  return { animeToDisplay, viewMode, setViewMode };
}