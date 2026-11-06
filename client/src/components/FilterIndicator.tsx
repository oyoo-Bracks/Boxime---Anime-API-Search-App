import "../styles/filterIndicator.css";

type FilterIndicatorProps = {
  className?: string;
  genreOptions: string[];
};

export function FilterIndicator({
  className,
  genreOptions,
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
