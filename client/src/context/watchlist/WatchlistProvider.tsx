import { WatchlistContext } from "./WatchlistContext";
import { useWatchlist } from "../../hooks/useWatchlist";
import { useSearch } from "../../hooks/useSearch";
import { useWatchlistController } from "../../hooks/useWatchlistController";
import { useAnimeContext } from "../anime/useAnimeContext";
import { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import { useAnimeSearch } from "../../hooks/useAnimeSearch";
import { useAnimeCatalog } from "../../hooks/useAnimeCatalog";
import { useAnime } from "../../hooks/useAnime";
import { type ReactNode, useEffect, useState } from "react";
import type { WatchlistSortOptions } from "../../types/anime";
import { useWatchlistCatalog } from "../../hooks/useWatchlistCatalog";

type WatchlistProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function WatchlistProvider({
  children,
  userId,
}: WatchlistProviderProps) {
  const animeData = useAnimeContext();
  const watchlistAnimeData = useAnime(animeData.catalogCache);
  const { genres } = animeData;
  const [watchlistSortOption, setWatchlistSortOption] =
    useState<WatchlistSortOptions>("recentlyAdded");
  const watchlistData = useWatchlist(userId, watchlistSortOption);
  const search = useSearch();

  const { filteredAnime: watchlistAnimeToDisplay } = useWatchlistCatalog({
    anime: watchlistData.animeWatchlist,
    query: search.submittedQuery,
    formats: search.formatOptions,
    genres: search.genreOptions,
  });

  const controller = useWatchlistController();
  const { searchMode } = controller;

  const animeSearch = useAnimeSearch({
    getAnime: watchlistAnimeData.getAnime,
    search,
    searchMode,
  });
  const catalogViewMode = useCatalogViewMode("grid");

  const { animeToDisplay } = useAnimeCatalog({
    anime: watchlistAnimeData.anime,
    formats: search.formatOptions,
    genres: search.genreOptions,
    sortOption: search.sortOption,
    displayedQuery: search.submittedQuery,
  });

  const { initialAnime, fetchAnimeCatalog } = watchlistAnimeData;

  const { initializeFromSharedInitialData } = watchlistAnimeData;

  useEffect(() => {
    // Wait until the shared initial catalog is available.
    if (initialAnime.length === 0) {
      return;
    }

    if (searchMode === "watchlist" || search.submittedQuery) {
      return;
    }

    // Don't fetch a catalog while a search query is active.
    // Search results are handled by useAnimeSearch.
    if (search.submittedQuery) {
      return;
    }

    void fetchAnimeCatalog({
      requestSort: search.submittedSortOption,
      genres: search.submittedGenreOptions,
      formats: search.submittedFormatOptions,
    });
  }, [
    initialAnime,
    fetchAnimeCatalog,
    search.submittedQuery,
    search.submittedSortOption,
    search.submittedGenreOptions,
    search.submittedFormatOptions,
    searchMode,
  ]);

  useEffect(() => {
    if (animeData.initialAnime.length === 0) {
      return;
    }

    initializeFromSharedInitialData({
      anime: animeData.initialAnime,
      genres: animeData.genres,
      currentPage: animeData.initialCurrentPage,
      hasNextPage: animeData.initialHasNextPage,
    });
  }, [
    animeData.initialAnime,
    animeData.genres,
    animeData.initialCurrentPage,
    animeData.initialHasNextPage,
    initializeFromSharedInitialData,
  ]);

  return (
    <WatchlistContext.Provider
      value={{
        ...watchlistData,
        animeData: watchlistAnimeData,
        search,
        genres,
        ...controller,
        catalogViewMode,
        animeSearch,
        animeToDisplay,
        watchlistSortOption,
        setWatchlistSortOption,
        relatedAnimeCache: animeData.relatedAnimeCache,
        watchlistAnimeToDisplay,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}
