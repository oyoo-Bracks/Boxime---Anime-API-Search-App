import type { BoximeSortOptions } from "../types/anime";
import "../styles/sortControl.css";
type SortControlProps = {
  sortOption: BoximeSortOptions;
  onSortChange: (option: BoximeSortOptions) => void;
};

export function SortControl({ sortOption, onSortChange }: SortControlProps) {
  return (
    <div className="sort-control">
      <label htmlFor="anime-sort">Sort by:</label>

      <div className="select-container">
        <select
          id="anime-sort"
          className="sort-select"
          value={sortOption}
          onChange={(event) =>
            onSortChange(event.target.value as BoximeSortOptions)
          }
        >
          <option value="score">Highest score</option>
          <option value="trending">Trending</option>
          <option value="year">Newest first</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>
    </div>
  );
}
