import type { ReactNode } from "react";
import { WatchlistContext } from "./WatchlistContext";
import { useWatchlist } from "../../hooks/useWatchlist";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useWatchlistController } from "../../hooks/useWatchlistController";

type WatchlistProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function WatchlistProvider({
  children,
  userId,
}: WatchlistProviderProps) {
  const watchlistData = useWatchlist(userId);
  const animeData = useAnime();
  const search = useSearch();
  const controller = useWatchlistController();

  return (
    <WatchlistContext.Provider
      value={{
        ...watchlistData,
        animeData,
        search,
        ...controller,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}