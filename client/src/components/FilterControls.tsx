import { Icons } from "./icons/Icons.tsx";
import type { BoximeFormatOptions } from "../types/anime.ts";

type FilterControlsProps = {
  className?: string;
  formatOptions: BoximeFormatOptions[];
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
};

export function FilterControls({
  className,
  formatOptions,
  onFormatChange,
}: FilterControlsProps) {
  function handleFormatChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { checked, value } = event.target;

    const newFormats = checked
      ? [...formatOptions, value as BoximeFormatOptions]
      : formatOptions.filter((format) => format !== value);

    onFormatChange(newFormats);
    console.log("Selected formats:", newFormats);
    console.log("Current formatOptions state:", formatOptions);
    console.log("Current submittedFormats state:", formatOptions);
  }

  return (
    <div className={`catalog-extra-filters ${className || ""}`}>
      <div className="extra-filters">
        <div role="group" aria-label="Anime formats" className="format-filters">
          <label className="format-filter-label" htmlFor="series-filter">
            Series
            <input
              type="checkbox"
              checked={formatOptions.includes("series")}
              className="format-checkbox series-filter"
              id="series-filter"
              value="series"
              onChange={(event) => handleFormatChange(event)}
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
