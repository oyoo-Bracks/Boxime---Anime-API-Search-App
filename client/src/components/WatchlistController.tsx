import type {
  AniListAnime,
  BoximeFormatOptions,
  BoximeSortOptions,
  WatchlistSortOptions,
} from "../types/anime.ts";
import { SearchForm } from "./SearchForm.tsx";
import { SortControl } from "./SortControl.tsx";
import { FilterIndicator } from "./FilterIndicator.tsx";
import { FilterControls } from "./FilterControls.tsx";
import "../styles/watchlistController.css";
import {
  useWatchlistController,
  type WatchlistDisplayStatus,
} from "../hooks/useWatchlistController.ts";
import { ViewToggle } from "./ViewToggle.tsx";
import { ResultCount } from "./ResultCount.tsx";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";

type WatchlistControllerProps = {
  formatOptions: BoximeFormatOptions[];
  genreOptions: string[];
  availableGenres: string[];
  query: string;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  isLoading: boolean;
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange: (selectedGenres: string[]) => void;
  onFormatClear: () => void;
  onGenreClear: () => void;
  onFilterSubmit: () => void;
  submittedFormatOptions: BoximeFormatOptions[];
  submittedGenreOptions: string[];
  animeCardViewMode: "grid" | "list";
  setAnimeCardViewMode: (mode: "grid" | "list") => void;
  entryCardViewMode: "compact" | "card";
  setEntryCardViewMode: (mode: "compact" | "card") => void;
  animeToDisplay: AniListAnime[];
  sortOption: BoximeSortOptions;
  watchlistSortOption: WatchlistSortOptions;
  onSortChange: (sort: BoximeSortOptions) => void;
  onWatchlistSortChange: (sort: WatchlistSortOptions) => void;
  submittedQuery: string;
  matchingStatuses: Exclude<WatchlistDisplayStatus, "all">[];
  isAllManuallySelected: boolean;
  handleMobileDisplayedStatusChange: (status: WatchlistDisplayStatus) => void;
} & Omit<
  Pick<
    ReturnType<typeof useWatchlistController>,
    | "searchMode"
    | "setSearchMode"
    | "operationMode"
    | "setOperationMode"
    | "displayedStatus"
    | "handleDisplayedStatusChange"
  >,
  "setOperationMode"
> & {
    setOperationMode: (mode: "normal" | "organize") => void;
  };

export function WatchlistController({
  searchMode,
  submittedQuery,
  setSearchMode,
  query,
  onFormSubmit,
  onFormClear,
  onQueryChange,
  isLoading,
  sortOption,
  onSortChange,
  formatOptions,
  genreOptions,
  availableGenres,
  onFormatChange,
  onGenreChange,
  animeCardViewMode,
  setAnimeCardViewMode,
  operationMode,
  setOperationMode,
  displayedStatus,
  handleDisplayedStatusChange,
  submittedFormatOptions,
  submittedGenreOptions,
  setEntryCardViewMode,
  entryCardViewMode,
  onFormatClear,
  onGenreClear,
  onFilterSubmit,
  animeToDisplay,
  watchlistSortOption,
  onWatchlistSortChange,
  matchingStatuses,
  handleMobileDisplayedStatusChange,
}: WatchlistControllerProps) {
  const hasSubmittedFilters =
    submittedQuery.trim() !== "" ||
    submittedFormatOptions.length > 0 ||
    submittedGenreOptions.length > 0;

  const { isTablet, isMobile, showFavoritesOnly, setShowFavoritesOnly } =
    useWatchlistContext();

  return (
    <div
      className={`watchlist-controller ${searchMode === "anilist" ? "anilist-mode" : "watchlist-mode"} `}
    >
      <div className={`search-section ${submittedQuery ? "submitted" : ""}`}>
        <SearchForm
          submittedQuery={submittedQuery}
          query={query}
          className="watchlist-search-form"
          onFormSubmit={(q) => onFormSubmit(q)}
          onFormClear={() => onFormClear()}
          onQueryChange={(q) => onQueryChange(q)}
          isLoading={isLoading}
        />
        <div className="search-mode-container">
          <label>
            Watchlist
            <input
              type="radio"
              name="searchMode"
              value="watchlist"
              checked={searchMode === "watchlist"}
              onChange={() => setSearchMode("watchlist")}
            />
          </label>

          <label>
            AniList
            <input
              type="radio"
              name="searchMode"
              value="anilist"
              checked={searchMode === "anilist"}
              onChange={() => setSearchMode("anilist")}
            />
          </label>
        </div>
      </div>
      <FilterControls
        availableGenres={availableGenres}
        genreOptions={genreOptions}
        formatOptions={formatOptions}
        className="filter-controls watchlist-filters"
        onFormatChange={onFormatChange}
        onGenreChange={onGenreChange}
        submittedFormatOptions={submittedFormatOptions}
        submittedGenreOptions={submittedGenreOptions}
        onFormatClear={onFormatClear}
        onGenreClear={onGenreClear}
        onFilterSubmit={onFilterSubmit}
        filterControlMode={
          searchMode === "watchlist" ? "watchlistFilter" : "catalogFilter"
        }
      />

      <div className="watchlist-sort-control-and-fav-check-container">
        <SortControl
          sortOwner={searchMode === "watchlist" ? "watchlist" : "catalog"}
          submittedQuery={query}
          isLoading={isLoading}
          sortOption={
            searchMode === "watchlist" ? watchlistSortOption : sortOption
          }
          onCatalogSortChange={onSortChange}
          onWatchlistSortChange={onWatchlistSortChange}
        />

        {(searchMode === "watchlist" && !isTablet) && (
          <label className="favorite-check-label mobile">
            {isMobile ? "Favs" : "My Favorites"}

            <input
              className="favorite-check"
              type="checkbox"
              checked={showFavoritesOnly}
              onChange={(e) => setShowFavoritesOnly(e.target.checked)}
            />
          </label>
        )}
      </div>

      {(isTablet && searchMode === "watchlist") && (
        <label className="favorite-check-label tablet">
          {isMobile ? "Favs" : "My Favorites"}

          <input
            className="favorite-check"
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => setShowFavoritesOnly(e.target.checked)}
          />
        </label>
      )}

      {!isMobile && (
        <FilterIndicator
          onGenreClear={onGenreClear}
          className="watchlist-indicators"
          genreOptions={genreOptions}
        />
      )}

      {searchMode === "watchlist" ? (
        <>
          <div className="watchlist-selections">
            <div className="mode-view-selections">
              <div className="view-selection">
                <label>
                  Compact
                  <input
                    type="radio"
                    name="view"
                    value="compact"
                    checked={entryCardViewMode === "compact"}
                    onChange={() => setEntryCardViewMode("compact")}
                  />
                </label>
                <label>
                  Card
                  <input
                    type="radio"
                    name="view"
                    value="card"
                    checked={entryCardViewMode === "card"}
                    onChange={() => setEntryCardViewMode("card")}
                  />
                </label>
              </div>
              <div className="mode-selection">
                <label>
                  Normal Mode
                  <input
                    type="radio"
                    name="mode"
                    value="normal"
                    checked={operationMode === "normal"}
                    onChange={() => setOperationMode("normal")}
                  />
                </label>
                <label>
                  Organize Mode
                  <input
                    type="radio"
                    name="mode"
                    value="organize"
                    checked={operationMode === "organize"}
                    onChange={() => setOperationMode("organize")}
                  />
                </label>
              </div>
            </div>
            <div className="status-selections">
              {/* Desktop checkboxes */}
              <label>
                All
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("all")}
                  onChange={() => handleDisplayedStatusChange("all")}
                />
              </label>

              <label
                className={
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("watching") &&
                  !displayedStatus.includes("watching")
                    ? "has-matching-results"
                    : ""
                }
              >
                Watching
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("watching")}
                  onChange={() => handleDisplayedStatusChange("watching")}
                />
              </label>

              <label
                className={
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("planning") &&
                  !displayedStatus.includes("planning")
                    ? "has-matching-results"
                    : ""
                }
              >
                Planning
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("planning")}
                  onChange={() => handleDisplayedStatusChange("planning")}
                />
              </label>

              <label
                className={
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("paused") &&
                  !displayedStatus.includes("paused")
                    ? "has-matching-results"
                    : ""
                }
              >
                Paused
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("paused")}
                  onChange={() => handleDisplayedStatusChange("paused")}
                />
              </label>

              <label
                className={
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("completed") &&
                  !displayedStatus.includes("completed")
                    ? "has-matching-results"
                    : ""
                }
              >
                Completed
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("completed")}
                  onChange={() => handleDisplayedStatusChange("completed")}
                />
              </label>

              <label
                className={
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("dropped") &&
                  !displayedStatus.includes("dropped")
                    ? "has-matching-results"
                    : ""
                }
              >
                Dropped
                <input
                  type="checkbox"
                  checked={displayedStatus.includes("dropped")}
                  onChange={() => handleDisplayedStatusChange("dropped")}
                />
              </label>

              {/* Mobile radio buttons */}
              <label className="mobile-status-label">
                All
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("all")}
                  onChange={() => handleMobileDisplayedStatusChange("all")}
                />
              </label>

              <label
                className={`mobile-status-label ${
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("watching") &&
                  !displayedStatus.includes("watching")
                    ? "has-matching-results"
                    : ""
                }`}
              >
                Watching
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("watching")}
                  onChange={() => handleMobileDisplayedStatusChange("watching")}
                />
              </label>

              <label
                className={`mobile-status-label ${
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("planning") &&
                  !displayedStatus.includes("planning")
                    ? "has-matching-results"
                    : ""
                }`}
              >
                Planning
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("planning")}
                  onChange={() => handleMobileDisplayedStatusChange("planning")}
                />
              </label>

              <label
                className={`mobile-status-label ${
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("paused") &&
                  !displayedStatus.includes("paused")
                    ? "has-matching-results"
                    : ""
                }`}
              >
                Paused
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("paused")}
                  onChange={() => handleMobileDisplayedStatusChange("paused")}
                />
              </label>

              <label
                className={`mobile-status-label ${
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("completed") &&
                  !displayedStatus.includes("completed")
                    ? "has-matching-results"
                    : ""
                }`}
              >
                Completed
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("completed")}
                  onChange={() =>
                    handleMobileDisplayedStatusChange("completed")
                  }
                />
              </label>

              <label
                className={`mobile-status-label ${
                  hasSubmittedFilters &&
                  !displayedStatus.includes("all") &&
                  matchingStatuses.includes("dropped") &&
                  !displayedStatus.includes("dropped")
                    ? "has-matching-results"
                    : ""
                }`}
              >
                Dropped
                <input
                  type="radio"
                  name="mobile-status"
                  checked={displayedStatus.includes("dropped")}
                  onChange={() => handleMobileDisplayedStatusChange("dropped")}
                />
              </label>
            </div>
          </div>
          <FilterIndicator
            onGenreClear={onGenreClear}
            className="watchlist-indicators"
            genreOptions={genreOptions}
          />
        </>
      ) : (
        <>
          <div className="watchlist-result-count-and-view-toggle-container">
            {!isMobile && (
              <ResultCount animeToDisplay={animeToDisplay} />
            )}
            <ViewToggle
              viewMode={animeCardViewMode}
              setViewMode={setAnimeCardViewMode}
            />
          </div>

          {(isMobile ) && (
            <div className="section-heading-watchlist">
              <ResultCount animeToDisplay={animeToDisplay} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
