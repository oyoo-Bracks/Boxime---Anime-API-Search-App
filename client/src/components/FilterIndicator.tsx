import type { BoximeFormatOptions } from "../types/anime.ts";
import "../styles/filterIndicator.css";

type FilterIndicatorProps = {
  className?: string;
  formatOptions: BoximeFormatOptions[];
  genreOptions: string[];
};

export function FilterIndicator({
  className,
  formatOptions,
  genreOptions,
}: FilterIndicatorProps) {
  return (
    <div className={className} aria-label="Selected filters">
      <div
        className={`selected-container format-container ${
          formatOptions.length === 0 ? "is-empty" : ""
        }`}
      >
        <span
          className="selected-filters-label format-label"
        >
          Formats:
        </span>
        <span className="selected-formats">{formatOptions.join(", ")}</span>
      </div>

      <div
        className={`selected-container genre-container ${genreOptions.length === 0 ? "is-empty" : ""
        }`}
      >
        <span
          className="selected-filters-label genre-label"
        >
          Genres:
        </span>
        <span className="selected-genres">{genreOptions.join(", ")}</span>
      </div>
    </div>
  );
}
