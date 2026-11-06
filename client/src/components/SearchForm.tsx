import { useRef } from "react";
import { Icons } from "./icons/Icons.tsx";

type SearchFormProps = {
  query: string;
  isLoading: boolean;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  className?: string;
};

export function SearchForm({
  query,
  isLoading,
  onFormSubmit,
  onFormClear,
  onQueryChange,
  className,
}: SearchFormProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <form
      className={className}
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
    
      <Icons name="search" className="search-icon" />

      <input
        name="search"
        type="search"
        ref={inputRef}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search anime by title..."
        aria-label="Search anime by title"
      />
     
        <button
          className="clear-search"
          type="button"
          onClick={onFormClear}
          aria-label="Clear search"
        >
          {query && !isLoading ? "X" : ""}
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
        {isLoading ? (
          <span className="loading-spinner" aria-hidden="true"></span>
        ) : (
          "Search"
        )}
      </button>
    </form>
  );
}
