import { createContext } from "react";
import type { useWatchlist } from "../../hooks/useWatchlist";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";
import type { useWatchlistController } from "../../hooks/useWatchlistController";

type WatchlistContextType = ReturnType<typeof useWatchlist> & {
  animeData: ReturnType<typeof useAnime>;
  search: ReturnType<typeof useSearch>;
  genres: string[];
} & ReturnType<typeof useWatchlistController>;

export const WatchlistContext = createContext<
  WatchlistContextType | undefined
>(undefined);