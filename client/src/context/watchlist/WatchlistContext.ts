import { createContext } from "react";
import type { useWatchlist } from "../../hooks/useWatchlist";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";
import type { useWatchlistController } from "../../hooks/useWatchlistController";
import type { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import type { useAnimeSearch } from "../../hooks/useAnimeSearch";
import type { AniListAnime, WatchlistSortOptions } from "../../types/anime";
import type { useRelatedAnimeCache } from "../../hooks/useRelatedAnime";

type WatchlistContextType = ReturnType<typeof useWatchlist> & {
  animeData: ReturnType<typeof useAnime>;
  search: ReturnType<typeof useSearch>;
  genres: string[];
  catalogViewMode: ReturnType<typeof useCatalogViewMode>;
  animeSearch: ReturnType<typeof useAnimeSearch>;
  animeToDisplay: AniListAnime[];
  watchlistAnimeToDisplay: AniListAnime[];
  watchlistSortOption: WatchlistSortOptions;
  setWatchlistSortOption: (option: WatchlistSortOptions) => void;
  relatedAnimeCache: ReturnType<typeof useRelatedAnimeCache>;
  isMobile: boolean;
  isTablet: boolean;
} & ReturnType<typeof useWatchlistController>;

export const WatchlistContext = createContext<WatchlistContextType | undefined>(
  undefined,
);
