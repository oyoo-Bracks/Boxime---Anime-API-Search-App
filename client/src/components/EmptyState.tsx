import "../styles/emptyState.css";

type EmptyStateProps = {
  emptyStateOwner: "watchlist" | "catalog";
  searchMode?: "watchlist" | "anilist";

  animeData: {
    displayedQuery: string;
  };
  search: {
    handleFormClear: () => void;
    handleGenreClear?: () => void;
    handleFormatClear?: () => void;
    handleWatchlistFormClear?: () => void;
    handleWatchlistGenreClear?: () => void;
    handleWatchlistFormatClear?: () => void;
  };
  filterType: "local" | "submitted";
  handleFilterSubmit?: () => void;
};

export function EmptyState({
  animeData,
  search,
  filterType,
  handleFilterSubmit,
  emptyStateOwner,
  searchMode = "anilist",
}: EmptyStateProps) {
  if (filterType === "submitted") {
    return (
      <div className="empty-state empty-fetch-state">
        <span className="empty-symbol">⌕</span>
        <h3>
          {animeData.displayedQuery ? "No titles found" : "No anime to display"}
        </h3>
        <p>
          {animeData.displayedQuery
            ? emptyStateOwner === "watchlist"
              ? `No "${animeData.displayedQuery}" in your watchlist.`
              : `We couldn't find any anime for "${animeData.displayedQuery}". Try another title.`
            : emptyStateOwner === "watchlist"
              ? "Nothing found in your watchlist."
              : "Search for an anime title to get started."}
        </p>

        <button
          className="reset-button"
          onClick={() => {
            if (searchMode === "watchlist") {
              search.handleWatchlistFormClear?.();
              search.handleWatchlistGenreClear?.();
              search.handleWatchlistFormatClear?.();
              return;
            }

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
  } else {
    return (
      <div className="empty-state empty-local-filter-state">
        <h3>No titles found</h3>
        <p>Local filters returned no results.</p>

        {searchMode === "anilist" && (
          <>
            <p>Try submitting the selected filters.</p>

            <button
              className="reset-button"
              onClick={() => handleFilterSubmit?.()}
              type="button"
            >
              Submit filters
            </button>
          </>
        )}
      </div>
    );
  }
}
