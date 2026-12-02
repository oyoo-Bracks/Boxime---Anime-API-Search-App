import type { BoximeFormatOptions } from "../types/anime.ts";
import "../styles/filterControl.css";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import { useEffect } from "react";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext";
import { FilterIndicator } from "./FilterIndicator";
type FilterControlsProps = {
  className?: string;
  formatOptions: BoximeFormatOptions[];
  availableGenres: string[];
  genreOptions: string[];
  submittedFormatOptions: BoximeFormatOptions[];
  submittedGenreOptions: string[];
  onFormatChange: (selectedFormats: BoximeFormatOptions[]) => void;
  onGenreChange: (selectedGenres: string[]) => void;
  onFilterSubmit?: () => void;
  onFormatClear?: () => void;
  onGenreClear?: () => void;
  filterControlMode?: "watchlistFilter" | "catalogFilter";
};

export function FilterControls({
  className,
  onGenreClear,
  formatOptions,
  genreOptions,
  availableGenres,
  onFormatChange,
  onGenreChange,
  submittedFormatOptions,
  submittedGenreOptions,
  onFormatClear,
  onFilterSubmit,
  filterControlMode = "catalogFilter",
}: FilterControlsProps) {
  const [isGenrePopupOpen, setIsGenrePopupOpen] = useState(false);
  const genreFilterRef = useRef<HTMLDivElement>(null);
  const { isMobile } = useWatchlistContext();

  function handleFormatChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { checked, value } = event.target;
    const selectedFormat = value as BoximeFormatOptions;

    const newFormats = checked
      ? [...formatOptions, selectedFormat]
      : formatOptions.filter((format) => format !== selectedFormat);

    onFormatChange(newFormats);

    console.log("Selected formats:", newFormats);
  }

  function handleGenreToggle(genre: string) {
    const newGenres = genreOptions.includes(genre)
      ? genreOptions.filter((selectedGenre) => selectedGenre !== genre)
      : [...genreOptions, genre];

    onGenreChange(newGenres);
  }

  // shows the reset button when any filter is active (format or genre)
  const isFormatFilterActive = formatOptions.length > 0;
  const isGenreFilterActive = genreOptions.length > 0;
  const isGenreFilterSubmitted = submittedGenreOptions.length > 0;
  const isFormatFilterSubmitted = submittedFormatOptions.length > 0;

  const hasUnsubmittedChanges =
    formatOptions.length !== submittedFormatOptions.length ||
    genreOptions.length !== submittedGenreOptions.length ||
    !formatOptions.every((format) => submittedFormatOptions.includes(format)) ||
    !genreOptions.every((genre) => submittedGenreOptions.includes(genre));

  const isFilterSubmitted = isFormatFilterSubmitted || isGenreFilterSubmitted;

  console.log("Submitted formats:", submittedFormatOptions);
  console.log("Submitted genres:", submittedGenreOptions);

  console.log("Available genres:", availableGenres);
  console.log("Selected genres:", genreOptions);

  useEffect(() => {
    if (formatOptions.length === 0 && genreOptions.length === 0) {
      if (
        submittedFormatOptions.length > 0 ||
        submittedGenreOptions.length > 0
      ) {
        if (submittedFormatOptions.length > 0) {
          onFormatClear?.();
        }
        if (submittedGenreOptions.length > 0) {
          onGenreClear?.();
        }
      }
    }
  }, [
    formatOptions,
    genreOptions,
    submittedFormatOptions,
    submittedGenreOptions,
    onFormatClear,
    onGenreClear,
  ]);

  const previousMode = useRef(filterControlMode);

  useEffect(() => {
    if (
      filterControlMode === "watchlistFilter" &&
      previousMode.current !== "watchlistFilter"
    ) {
      onFormatClear?.();
      onGenreClear?.();
    }

    previousMode.current = filterControlMode;
  }, [filterControlMode, onFormatClear, onGenreClear]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        genreFilterRef.current &&
        !genreFilterRef.current.contains(event.target as Node)
      ) {
        setIsGenrePopupOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className={className}>
      <button
        type="button"
        className={`clear-format-filters ${!isFormatFilterActive ? "disabled" : ""}`}
        disabled={!isFormatFilterActive}
        onClick={onFormatClear}
      >
        <X size={16} strokeWidth={5} />
      </button>
      <div className="extra-filters" ref={genreFilterRef}>
        <div role="group" aria-label="Anime formats" className="format-filters">
          <label
            className={`format-filter-label ${formatOptions.includes("series") ? "active" : ""} ${submittedFormatOptions.includes("series") ? "submitted" : ""}`}
            htmlFor="series-filter"
          >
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

          <label
            className={`format-filter-label ${formatOptions.includes("movie") ? "active" : ""} ${submittedFormatOptions.includes("movie") ? "submitted" : ""}`}
            htmlFor="movie-filter"
          >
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

          <label
            className={`format-filter-label ${formatOptions.includes("tv_short") ? "active" : ""} ${submittedFormatOptions.includes("tv_short") ? "submitted" : ""}`}
            htmlFor="tv-short-filter"
          >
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

          <label
            className={`format-filter-label ${formatOptions.includes("ova") ? "active" : ""} ${submittedFormatOptions.includes("ova") ? "submitted" : ""}`}
            htmlFor="ova-filter"
          >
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

          <label
            className={`format-filter-label ${formatOptions.includes("ona") ? "active" : ""} ${submittedFormatOptions.includes("ona") ? "submitted" : ""}`}
            htmlFor="ona-filter"
          >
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

          <label
            className={`format-filter-label ${formatOptions.includes("special") ? "active" : ""} ${submittedFormatOptions.includes("special") ? "submitted" : ""}`}
            htmlFor="special-filter"
          >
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
          onClick={() => setIsGenrePopupOpen((prev) => !prev)}
          type="button"
          className={`genre-filter-button ${isGenreFilterActive ? "active" : ""} ${isGenreFilterSubmitted ? "submitted" : ""}`}
        >
          <span>Genres</span>
          <div className="genre-tag-icon "></div>
        </button>

        {isGenrePopupOpen && (
          <div className="genre-popup">
            {availableGenres.map((genre) => (
              <label
                key={genre}
                className={`genre-filter-label ${genreOptions.includes(genre) ? "active" : ""} ${submittedGenreOptions.includes(genre) ? "submitted" : ""}`}
              >
                <input
                  className="genre-checkbox"
                  type="checkbox"
                  checked={genreOptions.includes(genre)}
                  onChange={() => handleGenreToggle(genre)}
                />
                <span>{genre}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {isMobile && filterControlMode === "catalogFilter" && (
        <FilterIndicator
          genreOptions={genreOptions}
          onGenreClear={onGenreClear}
          className="filter-indicator"
        />
      )}

      {/* Apply filters */}
      {filterControlMode === "catalogFilter" ? (
        <button
          onClick={onFilterSubmit}
          type="button"
          className={`filter-action-button ${
            hasUnsubmittedChanges ? "active" : ""
          } ${isFilterSubmitted && !hasUnsubmittedChanges ? "submitted" : ""}`}
          disabled={!hasUnsubmittedChanges}
        >
          <div className="filter-icon"> </div>
          {isMobile}
          <span>Filters</span>
        </button>
      ) : null}
    </div>
  );
}
