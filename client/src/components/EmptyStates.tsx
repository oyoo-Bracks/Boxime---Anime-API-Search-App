type EmptyStateProps = {
  animeData: {
    displayedQuery: string;
  };
  search: {
    handleFormClear: () => void;
    handleGenreClear?: () => void;
    handleFormatClear?: () => void;
  };
};

export function EmptyState({ animeData, search}: EmptyStateProps) {

  return (
    <div className="empty-state">
      <span className="empty-symbol">⌕</span>
      <h3>
        {animeData.displayedQuery ? "No titles found" : "No anime to display"}
      </h3>
      <p>
        {animeData.displayedQuery
          ? `We couldn't find any anime for "${animeData.displayedQuery}". Try another title.`
          : "Search for an anime title to get started."}
      </p>

      <button
        className="reset-button"
        onClick={() => {
          search.handleFormClear();
          search.handleGenreClear?.();
          search.handleFormatClear?.();
        }}
        type="button"
      >
        Show all titles
      </button>
    </div>
  );
}
