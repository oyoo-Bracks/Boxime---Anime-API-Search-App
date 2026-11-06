import {Icons} from "./icons/Icons.tsx";

type FilterControlsProps = {
    className?: string; 
}


export function FilterControls({ className }: FilterControlsProps) {
  return (
    <div className={`catalog-extra-filters ${className || ""}`}>
      <div className="extra-filters">
        <div role="group" aria-label="Anime formats" className="format-filters">
          <label className="format-filter-label" htmlFor="series-filter">
            Series
            <input
              type="checkbox"
              className="format-checkbox series-filter"
              id="series-filter"
              value="series"
              
            />
          </label>

          <label className="format-filter-label" htmlFor="movie-filter">
            Movie
            <input
              type="checkbox"
              className="format-checkbox movie-filter"
              id="movie-filter"
              value="movie"
            />
          </label>

          <label className="format-filter-label" htmlFor="ova-filter">
            OVA
            <input
              type="checkbox"
              className="format-checkbox ova-filter"
              id="ova-filter"
              value="ova"
            />
          </label>

          <label className="format-filter-label" htmlFor="ona-filter">
            ONA
            <input
              type="checkbox"
              className="format-checkbox ona-filter"
              id="ona-filter"
              value="ona"
            />
          </label>
        </div>

        <button type="button" className="genre-filter-button">
          <span>Genres</span>
          <Icons name="genre-tag-icon" className="genre-tag-icon" />
        </button>
      </div>

      {/* Apply filters */}
      <button type="button" className="filter-action-button">
        <Icons name="filter-icon" className="filter-icon" />
        <span>Filters</span>
      </button>
    </div>
  );
}
