import { type BoximeFormatOptions} from "../types/anime.ts";
type FilterIndicatorProps = {
    formatOptions: BoximeFormatOptions[];
    genreOptions: string[];
    className?: string;
  };



export function FilterIndicator( { formatOptions, genreOptions, className }: FilterIndicatorProps) {
  return (
    <div className={className} aria-label="Selected filters">
      {formatOptions.length > 0 && (
        <div className="selected-container format-container">
          <span className="selected-filters-label format">Formats:</span>
          <span className="selected-formats">
            {formatOptions.join(", ")}
          </span>
        </div>
      )}
      {genreOptions.length > 0 && (
        <div className="selected-container genre-container">
          <span className="selected-filters-label genre">Genres:</span>
          <span className="selected-genres">
            {genreOptions.join(", ")}
          </span>
        </div>
      )}
    </div>
  );
}
