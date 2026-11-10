import { useSearch } from "./useSearch";
import type { GetAnimeOptions } from "./useAnime";

type GetAnimeFunction = (options: GetAnimeOptions) => Promise<void>;

export function useAnimeSearch(getAnime: GetAnimeFunction) {
  const search = useSearch();

  function handleFilterSubmit() {
    search.handleFilterSubmit();

    void getAnime({
      searchTerm: search.submittedQuery,
      requestSort: search.submittedSortOption,
      genres: search.genreOptions,
      formats: search.formatOptions,
    });
  }

  function handleSearchSubmit(searchTerm: string) {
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
