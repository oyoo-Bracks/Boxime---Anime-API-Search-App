import type { FormEvent } from "react";

type SearchFormProps = {
  query: string;
  isLoading: boolean;
  onQueryChange: (query: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClear: () => void;
};

function SearchForm({
  query,
  isLoading,
  onQueryChange,
  onSubmit,
  onClear,
}: SearchFormProps) {
  return (
    <form className="search-form" onSubmit={onSubmit} role="search">
      <span className="search-icon" aria-hidden="true">
        &#x2315;
      </span>
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search anime by title..."
        aria-label="Search anime by title"
      />
      {query && (
        <button
          className="clear-search"
          type="button"
          onClick={onClear}
          aria-label="Clear search"
        >
          x
        </button>
      )}
      <button className="search-button" type="submit" disabled={isLoading}>
        {isLoading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}

export default SearchForm;
