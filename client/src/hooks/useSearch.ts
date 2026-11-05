import { useState } from "react";
import type { BoximeSortOptions } from "../types/anime";


export function useSearch() {
  const [query, setQuery] = useState("");
  const [sortOption, setSortOption] = useState<BoximeSortOptions>("trending");
  const [formatOptions, setFormatOptions] = useState<string[]>([]); 
  const [genreOptions, setGenreOptions] = useState<string[]>([]);

  const [submittedQuery, setSubmittedQuery] = useState("");
  const [submittedFormatOptions, setSubmittedFormatOptions] = useState<string[]>([]);
  const [submittedGenreOptions, setSubmittedGenreOptions] = useState<string[]>([]);


  function handleFormSubmit(searchTerm: string) {
    setSubmittedQuery(searchTerm);
  }

  function handleFormClear() {
    setQuery("");
    setSubmittedQuery("");
  }

  function handleQueryChange(newQuery: string) {
    setQuery(newQuery);
  }

  function handleFormatOptionsChange(newFormatOptions: string[]) {
    setFormatOptions(newFormatOptions);
  }

  function handleGenreOptionsChange(newGenreOptions: string[]) {
    setGenreOptions(newGenreOptions);
  }

  function handleFilterSubmit() {
    setSubmittedFormatOptions(formatOptions);
    setSubmittedGenreOptions(genreOptions);
  }

  return {
    query,
    submittedQuery,
    submittedFormatOptions,
    submittedGenreOptions,
    sortOption,
    setSortOption,
    formatOptions,
    genreOptions,
    handleFormSubmit,
    handleFormClear,
    handleQueryChange,
    handleFormatOptionsChange,
    handleGenreOptionsChange,
    handleFilterSubmit,
  };
}
