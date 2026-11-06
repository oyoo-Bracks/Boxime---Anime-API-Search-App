import type { BoximeFormatOptions, BoximeSortOptions } from "../types/anime.ts";
import { SearchForm } from "./SearchForm.tsx";
import { SortControl } from "./SortControl.tsx";
import { FilterIndicator } from "./FilterIndicator.tsx";
import { FilterControls } from "./FilterControls.tsx";

type WatchlistControllerProps = {
  formatOptions: BoximeFormatOptions[];
  genreOptions: string[];
  searchMode: "watchlist" | "anilist";
  setSearchMode: (mode: "watchlist" | "anilist") => void;
  query: string;
  onFormSubmit: (query: string) => void;
  onFormClear: () => void;
  onQueryChange: (query: string) => void;
  isLoading: boolean;
  sortOption: BoximeSortOptions;
  onSortChange: (sort: BoximeSortOptions) => void;
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange: (selectedGenres: string[]) => void;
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
  formatOptions,
  genreOptions,
  onFormatChange,
  onGenreChange,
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
      <FilterControls
        formatOptions={formatOptions}
        className="catalog-extra-filters"
        onFormatChange={onFormatChange}
        onGenreChange={onGenreChange}
      />

      <SortControl sortOption={sortOption} onSortChange={onSortChange} />

      <FilterIndicator
        className="watchlist-indicators"
        formatOptions={formatOptions}
        genreOptions={genreOptions}
      />

      <span className="selected-genres"></span>

      <div className="watchlist-selections">
        <div className="mode-view-selections">
          <div className="view-selection">
            <label>
              Compact
              <input type="radio"
                name="view"
                value="compact"
              />
            </label>
            <label>
              Card
              <input type="radio" 
                name="view"
                value="card"
              />
            </label>
          </div>
          <div className="mode-selection">
            <label>
              Normal Mode
              <input type="radio" 
              name="mode"
              value="normal"
              />
            </label>
            <label>
              Organize Mode
              <input type="radio" 
                name="mode"
                value="organize"
              />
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
