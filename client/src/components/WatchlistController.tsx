import type { BoximeSortOptions } from "../types/anime.ts";
import { SearchForm } from "./SearchForm.tsx";
import { SortControl } from "./SortControl.tsx";
import { Icons } from "./icons/Icons.tsx";

type WatchlistControllerProps = {
  searchMode: "watchlist" | "anilist";
  setSearchMode: (mode: "watchlist" | "anilist") => void;
  query: string;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  isLoading: boolean;
  sortOption: BoximeSortOptions;
  onSortChange: (sort: BoximeSortOptions) => void;
};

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
}: WatchlistControllerProps) {
  return (
    <div className="watchlist-controller">
      <div className="search-section">
        <SearchForm
          query={query}
          className="search-form"
          onFormSubmit={(q) => onFormSubmit(q)}
          onFormClear={() => onFormClear()}
          onQueryChange={(q) => onQueryChange(q)}
          isLoading={isLoading}
        />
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

      <div className="filter-section">
        <div className="format-filters">
          <label>
            Series
            <input type="checkbox" name="format" value="series" />
          </label>
          <label>
            Movie
            <input type="checkbox" name="format" value="movie" />
          </label>
          <label>
            OVA
            <input type="checkbox" name="format" value="ova" />
          </label>
          <label>
            ONA
            <input type="checkbox" name="format" value="ona" />
          </label>
        </div>
        <div className="genre-filters">
          <button>
            Genres <Icons name="genre-tag-icon" />
          </button>
        </div>
      </div>

      <SortControl sortOption={sortOption} onSortChange={onSortChange} />

      <span className="selected-genres"></span>

      <div className="watchlist-selections">
        <div className="mode-view-selections">
          <div className="view-selection">
            <label>
              Compact
              <input type="checkbox" />
            </label>
            <label>
              Card
              <input type="checkbox" />
            </label>
          </div>
          <div className="mode-selection">
            <label>
              Normal Mode
              <input type="checkbox" />
            </label>
            <label>
              Organize Mode
              <input type="checkbox" />
            </label>
          </div>
        </div>
        <div className="status-selection">
          <label>
            All
            <input type="checkbox" />
          </label>
          <label>
            Completed
            <input type="checkbox" />
          </label>
          <label>
            Watching
            <input type="checkbox" />
          </label>
          <label>
            Planning
            <input type="checkbox" />
          </label>
          <label>
            Paused
            <input type="checkbox" />
          </label>
          <label>
            Dropped
            <input type="checkbox" />
          </label>
        </div>
      </div>
    </div>
  );
}
