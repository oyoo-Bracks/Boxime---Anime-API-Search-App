import type { BoximeFormatOptions, BoximeSortOptions } from "../types/anime.ts";
import { SearchForm } from "./SearchForm.tsx";
import { SortControl } from "./SortControl.tsx";
import { FilterIndicator } from "./FilterIndicator.tsx";
import { FilterControls } from "./FilterControls.tsx";
import "../styles/watchlistController.css";
import {useWatchlistController} from "../hooks/useWatchlistController.ts";

type WatchlistControllerProps = {
  formatOptions: BoximeFormatOptions[];
  genreOptions: string[];
  availableGenres: string[];
  query: string;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  isLoading: boolean;
  sortOption: BoximeSortOptions;
  onSortChange: (sort: BoximeSortOptions) => void;
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange: (selectedGenres: string[]) => void;
  onFormatClear: () => void;
  onGenreClear: () => void;
  onFilterSubmit: () => void;
  submittedFormatOptions: BoximeFormatOptions[];
  submittedGenreOptions: string[];
} & Pick<
  ReturnType<typeof useWatchlistController>,
  | "searchMode"
  | "setSearchMode"
  | "viewMode"
  | "setViewMode"
  | "operationMode"
  | "setOperationMode"
  | "displayedStatus"
  | "handleDisplayedStatusChange"
>;

export function WatchlistController({
  searchMode,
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
  viewMode,
  setViewMode,
  operationMode,
  setOperationMode,
  displayedStatus,
  handleDisplayedStatusChange,
  submittedFormatOptions,
  submittedGenreOptions,
  onFormatClear,
  onGenreClear,
  onFilterSubmit,
}: WatchlistControllerProps) {
  return (
    <div className="watchlist-controller">
      <div className="search-section">
        <SearchForm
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
      />

      <SortControl sortOption={sortOption} onSortChange={onSortChange} />

      <FilterIndicator
        className="watchlist-indicators"
        genreOptions={genreOptions}
        onGenreChange={onGenreChange}
      />

      <div className="watchlist-selections">
        <div className="mode-view-selections">
          <div className="view-selection">
            <label>
              Compact
              <input type="radio" name="view" value="compact" checked={viewMode === "compact"} onChange={() => setViewMode("compact")} />
            </label>
            <label>
              Card
              <input  type="radio" name="view" value="card" checked={viewMode === "card"} onChange={() => setViewMode("card")} />
            </label>
          </div>
          <div className="mode-selection">
            <label>
              Normal Mode
              <input  type="radio" name="mode" value="normal" checked={operationMode === "normal"} onChange={() => setOperationMode("normal")} />
            </label>
            <label>
              Organize Mode
              <input type="radio" name="mode" value="organize" checked={operationMode === "organize"} onChange={() => setOperationMode("organize")} />
            </label>
          </div>
        </div>
        <div className="status-selections">
          <label>
            All
            <input type="checkbox" checked={displayedStatus.includes("all")} onChange={() => handleDisplayedStatusChange("all")} />
          </label>
          <label>
            Completed
            <input  type="checkbox" checked={displayedStatus.includes("completed")} onChange={() => handleDisplayedStatusChange("completed")} />
          </label>
          <label>
            Watching
            <input type="checkbox" checked={displayedStatus.includes("watching")} onChange={() => handleDisplayedStatusChange("watching")} />
          </label>
          <label>
            Planning
            <input type="checkbox" checked={displayedStatus.includes("planning")} onChange={() => handleDisplayedStatusChange("planning")} />
          </label>
          <label>
            Paused
            <input type="checkbox" checked={displayedStatus.includes("paused")} onChange={() => handleDisplayedStatusChange("paused")} />
          </label>
          <label>
            Dropped
            <input type="checkbox" checked={displayedStatus.includes("dropped")} onChange={() => handleDisplayedStatusChange("dropped")} />
          </label>
        </div>
      </div>
    </div>
  );
}
