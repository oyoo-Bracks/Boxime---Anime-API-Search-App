import searchIcon from "../assets/search-icon.svg";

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
      <img src={searchIcon} alt="Search Icon" className="search-icon" aria-hidden="true">
        
      </img>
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
