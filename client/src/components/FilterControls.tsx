import { Icons } from "./icons/Icons.tsx";
import type { BoximeFormatOptions } from "../types/anime.ts";

type FilterControlsProps = {
  className?: string;
  formatOptions: BoximeFormatOptions[];
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange?: (selectedGenres: string[]) => void;
};

export function FilterControls({
  className,
  formatOptions,
  onFormatChange,
  onGenreChange,
}: FilterControlsProps) {

  function handleFormatChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { checked, value } = event.target;
    const selectedFormat = value as BoximeFormatOptions;

    const newFormats = checked
      ? [...formatOptions, selectedFormat]
      : formatOptions.filter((format) => format !== selectedFormat);

    onFormatChange(newFormats);

    console.log("Selected formats:", newFormats);
  }

  function handleGenreChange() {
    const sampleGenres = ["Action", "Adventure", "Comedy", "Drama", "Fantasy"];
    onGenreChange(sampleGenres);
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
              onChange={handleFormatChange}
            />
          </label>

          <label className="format-filter-label" htmlFor="movie-filter">
            Movie
            <input
              type="checkbox"
              checked={formatOptions.includes("movie")}
              className="format-checkbox movie-filter"
              id="movie-filter"
              value="movie"
              onChange={handleFormatChange}
            />
          </label>

          <label className="format-filter-label" htmlFor="ova-filter">
            OVA
            <input
              type="checkbox"
              checked={formatOptions.includes("ova")}
              className="format-checkbox ova-filter"
              id="ova-filter"
              value="ova"
              onChange={handleFormatChange}
            />
          </label>

          <label className="format-filter-label" htmlFor="ona-filter">
            ONA
            <input
              type="checkbox"
              checked={formatOptions.includes("ona")}
              className="format-checkbox ona-filter"
              id="ona-filter"
              value="ona"
              onChange={handleFormatChange}
            />
          </label>
        </div>

        <button
          onClick={handleGenreChange}
          type="button"
          className="genre-filter-button"
        >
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
