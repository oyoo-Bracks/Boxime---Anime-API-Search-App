import type { GetAnimeOptions } from "./useAnime";
import type { useSearch } from "./useSearch";

type GetAnimeFunction = (options: GetAnimeOptions) => Promise<void>;

type UseAnimeSearchOptions = {
  getAnime: GetAnimeFunction;
  search: ReturnType<typeof useSearch>;
};

export function useAnimeSearch({ getAnime, search }: UseAnimeSearchOptions) {
  function handleFilterSubmit() {
    if (search.genreOptions.length === 0 && search.formatOptions.length === 0) {
      return;
    }
    search.handleFilterSubmit();

    void getAnime({
      searchTerm: search.submittedQuery,
      requestSort: search.submittedSortOption,
      genres: search.submittedGenreOptions,
      formats: search.submittedFormatOptions,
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
