import { useState } from "react";
import type { BoximeSortOptions, BoximeFormatOptions } from "../types/anime";

export function useSearch() {
  const [query, setQuery] = useState("");

  const [sortOption, setSortOption] = useState<BoximeSortOptions>("trending");
  const [formatOptions, setFormatOptions] = useState<BoximeFormatOptions[]>([]);
  const [genreOptions, setGenreOptions] = useState<string[]>([]);
  const [submittedSortOption, setSubmittedSortOption] =
    useState<BoximeSortOptions>("trending");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [submittedFormatOptions, setSubmittedFormatOptions] = useState<
    BoximeFormatOptions[]
  >([]);
  const [submittedGenreOptions, setSubmittedGenreOptions] = useState<string[]>(
    [],
  );

  // watchlist-specific state for filtering the watchlist catalog based on the search query and filters

  const [watchlistQuery, setWatchlistQuery] = useState("");
  const [watchlistSubmittedQuery, setWatchlistSubmittedQuery] = useState("");
  const [watchlistFormatOptions, setWatchlistFormatOptions] = useState<
    BoximeFormatOptions[]
  >([]);
  const [watchlistGenreOptions, setWatchlistGenreOptions] = useState<string[]>(
    [],
  );

  function handleFormSubmit(searchTerm: string) {
    setSubmittedQuery(searchTerm);
    setSubmittedSortOption(sortOption);
    setSubmittedFormatOptions(formatOptions);
    setSubmittedGenreOptions(genreOptions);
  }

  function handleFormClear() {
    setQuery("");
    setSubmittedQuery("");
  }

  function handleQueryChange(newQuery: string) {
    setQuery(newQuery);
  }

  function handleWatchlistQueryChange(newQuery: string) {
    setWatchlistQuery(newQuery);
  }

  function handleWatchlistFormSubmit(searchTerm: string) {
    setWatchlistSubmittedQuery(searchTerm);
  }

  function handleWatchlistFormatOptionsChange(
    newFormatOptions: BoximeFormatOptions[],
  ) {
    setWatchlistFormatOptions(newFormatOptions);
  }

  function handleWatchlistGenreOptionsChange(newGenreOptions: string[]) {
    setWatchlistGenreOptions(newGenreOptions);
  }

  function handleSortChange(newSortOption: BoximeSortOptions) {
    setSortOption(newSortOption);
    setSubmittedSortOption(newSortOption);
  }

  function handleFormatOptionsChange(newFormatOptions: BoximeFormatOptions[]) {
    setFormatOptions(newFormatOptions);
  }

  function handleFormatClear() {
    setFormatOptions([]);
    setSubmittedFormatOptions([]);
  }

  function handleWatchlistFormClear() {
    setWatchlistQuery("");
    setWatchlistSubmittedQuery("");
  }

  function handleGenreClear() {
    setGenreOptions([]);
    setSubmittedGenreOptions([]);
  }

  function handleGenreOptionsChange(newGenreOptions: string[]) {
    setGenreOptions(newGenreOptions);
  }

  function handleFilterSubmit() {
    setSubmittedFormatOptions(formatOptions);
    setSubmittedGenreOptions(genreOptions);
  }

  function handleWatchlistFormatClear() {
    setWatchlistFormatOptions([]);
  }

  function handleWatchlistGenreClear() {
    setWatchlistGenreOptions([]);
  }

  function resetSearch() {
    // aniList mpde search state
    setQuery("");
    setSubmittedQuery("");
    setSortOption("trending");
    setFormatOptions([]);
    setGenreOptions([]);
    setSubmittedFormatOptions([]);
    setSubmittedGenreOptions([]);
    setSubmittedSortOption("trending");

    // watchlist search state
    setWatchlistQuery("");
    setWatchlistSubmittedQuery("");
    setWatchlistFormatOptions([]);
    setWatchlistGenreOptions([]);
  }

  return {
    query,
    submittedQuery,
    submittedFormatOptions,
    submittedGenreOptions,
    submittedSortOption,
    sortOption,
    formatOptions,
    genreOptions,
    handleSortChange,
    handleFormSubmit,
    handleFormClear,
    handleQueryChange,
    handleFormatOptionsChange,
    handleGenreOptionsChange,
    handleFilterSubmit,
    handleFormatClear,
    handleGenreClear,
    resetSearch,
    watchlistQuery,
    watchlistSubmittedQuery,
    watchlistFormatOptions,
    watchlistGenreOptions,
    handleWatchlistQueryChange,
    handleWatchlistFormSubmit,
    handleWatchlistFormatOptionsChange,
    handleWatchlistGenreOptionsChange,
    handleWatchlistFormClear,
    handleWatchlistFormatClear,
    handleWatchlistGenreClear,
  };
}
