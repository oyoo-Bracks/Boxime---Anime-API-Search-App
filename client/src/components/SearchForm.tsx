import { useRef } from "react";
import "../styles/searchForm.css";

type SearchFormProps = {
  query: string;
  isLoading: boolean;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  className?: string;
  submittedQuery: string;
};

export function SearchForm({
  query,
  isLoading,
  submittedQuery,
  onFormSubmit,
  onFormClear,
  onQueryChange,
  className,
}: SearchFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const matchCurrentSubmittedQuery = query.trim() === submittedQuery.trim();

  return (
    <form
      className={`${className} ${submittedQuery ? "submitted" : ""}` }
      onSubmit={(event) => {
        event.preventDefault();
        const searchTerm = query.trim();

        if (!searchTerm || isLoading) {
          return;
        }

        onFormSubmit(searchTerm);
      }}
      role="search"
    >
    
      <div className="search-icon" ></div>

      <input
      className={`search-input ${matchCurrentSubmittedQuery && query ? "matched-submitted" : ""}`}
        name="search"
        type="search"
        ref={inputRef}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={`${submittedQuery ? `active: "${submittedQuery}"`  : "Search anime by title..."}`}
        aria-label="Search anime by title"
      />
     
        <button
          className="clear-search"
          type="button"
          onClick={onFormClear}
          aria-label="Clear search"
          disabled={(!query && !submittedQuery )|| isLoading}
        >
          {(submittedQuery || query) && !isLoading ? "X" : ""}
        </button>
      
      <button
        className="search-button"
        type="submit"
        onClick={() => {
          if (!query) {
            if (inputRef.current) {
              inputRef.current.focus();
            }
          }
        }}
        disabled={isLoading}
        aria-label={isLoading ? "Searching" : "Search anime"}
        aria-busy={isLoading}
      >
        {isLoading && submittedQuery ? (
          <span className="loading-spinner" aria-hidden="true"></span>
        ) : (
          "Search"
        )}
      </button>
    </form>
  );
}
