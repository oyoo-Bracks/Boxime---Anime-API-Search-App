import type { ReactNode } from "react";
import { WatchlistContext } from "./WatchlistContext";
import { useWatchlist } from "../../hooks/useWatchlist";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useWatchlistController } from "../../hooks/useWatchlistController";
import { useAnimeContext } from "../anime/useAnimeContext";

type WatchlistProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function WatchlistProvider({
  children,
  userId,
}: WatchlistProviderProps) {
  const { genres } = useAnimeContext();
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
        genres,
        ...controller,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}