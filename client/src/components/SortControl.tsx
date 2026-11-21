import type { BoximeSortOptions, WatchlistSortOptions } from "../types/anime";
import "../styles/sortControl.css";
type SortControlProps = {
  isLoading: boolean;
  submittedQuery: string;
  sortOption: BoximeSortOptions | WatchlistSortOptions;
  onCatalogSortChange: (option: BoximeSortOptions) => void;
  onWatchlistSortChange?: (option: WatchlistSortOptions) => void;
  sortOwner: "watchlist" | "catalog";
};

export function SortControl({
  sortOption,
  onCatalogSortChange,
  onWatchlistSortChange,
  isLoading,
  submittedQuery,
  sortOwner,
}: SortControlProps) {
  return (
    <div className="sort-control">
      <label htmlFor="anime-sort">Sort by:</label>

      <div className="select-container">
        <select
          id="anime-sort"
          className={`sort-select ${sortOwner === "watchlist" ? "watchlist" : ""} ${isLoading && !submittedQuery ? "loading" : ""}`}
          value={sortOption}
          onChange={(event) => {
            const option = event.target.value as WatchlistSortOptions;

            if (sortOwner === "watchlist") {
              if (!onWatchlistSortChange) {
                throw new Error(
                  "onWatchlistSortChange is required for watchlist sorting.",
                );
              }

              onWatchlistSortChange(option);
            } else {
              if (option === "recentlyAdded" || option === "recentlyUpdated") {
                return;
              }

              onCatalogSortChange(option);
            }
          }}
        >
          {sortOwner === "watchlist" && (
            <>
              <option value="recentlyAdded">Recently Added</option>
              <option value="recentlyUpdated">Recently Updated</option>
            </>
          )}
          <option value="trending">Trending</option>
          <option value="score">Highest score</option>
          <option value="year">Newest first</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>
    </div>
  );
}
