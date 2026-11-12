import type { ReactNode } from "react";
import { WatchlistContext } from "./WatchlistContext";
import { useWatchlist } from "../../hooks/useWatchlist";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useWatchlistController } from "../../hooks/useWatchlistController";
import { useAnimeContext } from "../anime/useAnimeContext";
import { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import { useAnimeSearch } from "../../hooks/useAnimeSearch";
import { useAnimeCatalog } from "../../hooks/useAnimeCatalog";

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
  const animeSearch = useAnimeSearch({
    getAnime: animeData.getAnime,
    search,
  });
  const controller = useWatchlistController();
  const catalogViewMode = useCatalogViewMode("grid");

  const { animeToDisplay } = useAnimeCatalog({
    anime: animeData.anime,
    formats: search.formatOptions,
    genres: search.genreOptions,
    sortOption: search.sortOption,
  });

  return (
    <WatchlistContext.Provider
      value={{
        ...watchlistData,
        animeData,
        search,
        genres,
        ...controller,
        catalogViewMode,
        animeSearch,
        animeToDisplay,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}
