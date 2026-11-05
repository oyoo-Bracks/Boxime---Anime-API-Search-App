import { useState } from "react";
import type { AnimeSortOptions } from "../types/anime";


export function useSearch() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [sortOption, setSortOption] = useState<AnimeSortOptions>("trending");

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

  return {
    query,
    submittedQuery,
    sortOption,
    setSortOption,
    handleFormSubmit,
    handleFormClear,
    handleQueryChange,
  };
}
