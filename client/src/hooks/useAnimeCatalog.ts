import { useMemo, useState } from "react";
import { sortAnime } from "../utils/sortAnime";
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
  displayedQuery: string;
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
  displayedQuery,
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

    return displayedQuery
      ? sortAnime(filteredAnime, sortOption)
      : filteredAnime;
  }, [anime, formats, genres, sortOption, displayedQuery]);

  return { animeToDisplay, viewMode, setViewMode };
}
