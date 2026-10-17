type SearchFormProps = {
  query: string;
  isLoading: boolean;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
};

export function SearchForm({ query, isLoading, onFormSubmit, onFormClear, onQueryChange }: SearchFormProps) {
  return (
    <form
      className="search-form"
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
      <span className="search-icon" aria-hidden="true">
        ⌕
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
          onClick={onFormClear}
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
