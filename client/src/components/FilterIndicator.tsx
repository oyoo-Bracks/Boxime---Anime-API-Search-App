import "../styles/filterIndicator.css";
import { X } from "lucide-react";


type FilterIndicatorProps = {
  className?: string;
  genreOptions: string[];
  onGenreChange: (genres: string[]) => void;
};

export function FilterIndicator({
  className,
  genreOptions,
  onGenreChange,
}: FilterIndicatorProps) {
  const visibleGenres = genreOptions.slice(0, 3);
  const remainingGenresCount = genreOptions.length - visibleGenres.length;

  return (
    <div className={className} aria-label="Selected filters">
      <div
        className={`selected-container genre-container ${
          genreOptions.length === 0 ? "is-empty" : ""
        }`}
      >
        <button
          className="clear-genre-button"
          type="button"
          onClick={() => {
            onGenreChange([]);
          }}
          aria-label="Remove active genre filter"
        >
          <X size={16} strokeWidth={5} />
        </button>
        <span className="selected-filters-label genre-label">
          Selected Genres:
        </span>
        <span className="selected-genres">
          {visibleGenres.join(", ")}
          {remainingGenresCount > 0 && ` +${remainingGenresCount} more`}
        </span>
      </div>
    </div>
  );
}
