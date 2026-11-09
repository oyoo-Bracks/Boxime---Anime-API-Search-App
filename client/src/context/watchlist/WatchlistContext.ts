import { createContext } from "react";
import type { useWatchlist } from "../../hooks/useWatchlist";

type WatchlistContextType = ReturnType<typeof useWatchlist>;

export const WatchlistContext = createContext<
  WatchlistContextType | undefined
>(undefined);