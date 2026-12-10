import type { GetAnimeOptions } from "./useAnime";
import type { useSearch } from "./useSearch";

type GetAnimeFunction = (options: GetAnimeOptions) => Promise<void>;

type UseAnimeSearchOptions = {
  getAnime: GetAnimeFunction;
  search: ReturnType<typeof useSearch>;
  searchMode?: "watchlist" | "anilist";
};

export function useAnimeSearch({
  getAnime,
  search,
  searchMode = "anilist",
}: UseAnimeSearchOptions) {
  
  function handleFilterSubmit() {
    if (searchMode === "watchlist") return;

    const hasChanges =
      search.genreOptions.length !== search.submittedGenreOptions.length ||
      search.formatOptions.length !== search.submittedFormatOptions.length ||
      !search.genreOptions.every((genre) =>
        search.submittedGenreOptions.includes(genre),
      ) ||
      !search.formatOptions.every((format) =>
        search.submittedFormatOptions.includes(format),
      );

    if (!hasChanges) return;

    search.handleFilterSubmit();

    void getAnime({
      searchTerm: search.submittedQuery,
      requestSort: search.submittedSortOption,
      genres: search.genreOptions,
      formats: search.formatOptions,
    });
  }

  function handleSearchSubmit(searchTerm: string) {
    if (searchMode === "watchlist") {
      search.handleWatchlistFormSubmit(searchTerm);
      return;
    }

    search.handleFormSubmit(searchTerm);

    void getAnime({
      searchTerm,
      requestSort: search.sortOption,
      genres: search.genreOptions,
      formats: search.formatOptions,
    });
  }

  return {
    search,
    handleSearchSubmit,
    handleFilterSubmit,
  };
}
