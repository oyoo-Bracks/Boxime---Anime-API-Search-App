import type { BoximeFormatOptions } from "../types/anime.ts";
import "../styles/filterControl.css";
import { X } from "lucide-react";

type FilterControlsProps = {
  className?: string;
  formatOptions: BoximeFormatOptions[];
  genreOptions: string[];
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange: (selectedGenres: string[]) => void;
  onFilterSubmit?: () => void;
};

export function FilterControls({
  className,
  formatOptions,
  genreOptions,
  onFormatChange,
  onGenreChange,
  onFilterSubmit,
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
    const sampleGenres = ["action", "adventure", "comedy", "drama", "fantasy"];
    onGenreChange(sampleGenres);
  }

  // shows the reset button when any filter is active (format or genre)
  const isFormatFilterActive = formatOptions.length > 0;
  const isGenreFilterActive = genreOptions.length > 0;

  return (
    <div className={className}>
      <button
        type="button"
        className={`clear-format-filters ${!isFormatFilterActive ? "disabled" : ""}`}
        disabled={!isFormatFilterActive}
        onClick={() => {
          onFormatChange([]);
        }}
      >
        <X size={16} strokeWidth={5} />
      </button>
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

           <label className="format-filter-label" htmlFor="tv-short-filter">
            Shorts
            <input
              type="checkbox"
              checked={formatOptions.includes("tv_short")}
              className="format-checkbox tv_short-filter"
              id="tv-short-filter"
              value="tv_short"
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

          <label className="format-filter-label" htmlFor="special-filter">
            Special
            <input
              type="checkbox"
              checked={formatOptions.includes("special")}
              className="format-checkbox special-filter"
              id="special-filter"
              value="special"
              onChange={handleFormatChange}
            />
          </label>
        </div>

        <button
          onClick={handleGenreChange}
          type="button"
          className={`genre-filter-button ${isGenreFilterActive ? "active" : ""}`}
        >
          <span>Genres</span>
          <div className="genre-tag-icon "></div>
        </button>
      </div>

      {/* Apply filters */}
      <button onClick={onFilterSubmit} type="button" className="filter-action-button">
        <div className="filter-icon"> </div>
        <span>Filters</span>
      </button>
    </div>
  );
}
