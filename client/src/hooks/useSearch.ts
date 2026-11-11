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

  function resetSearch() {
    setQuery("");
    setSubmittedQuery("");
    setSortOption("trending");
    setFormatOptions([]);
    setGenreOptions([]);
    setSubmittedFormatOptions([]);
    setSubmittedGenreOptions([]);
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
  };
}
