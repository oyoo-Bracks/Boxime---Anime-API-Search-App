import type {AnimeSortOptions} from "../types/anime";
type SortControlProps = {
  sortOption: AnimeSortOptions;
  onSortChange: (option: AnimeSortOptions) => void;
};

export function SortControl({ sortOption, onSortChange }: SortControlProps) {
  return (
    <div className="sort-control">
      <label htmlFor="anime-sort">Sort by:</label>

      <select
        id="anime-sort"
        value={sortOption}
        onChange={(event) => onSortChange(event.target.value as AnimeSortOptions)}
      >
        <option value="score">Highest score</option>
        <option value="trending">Trending</option>
        <option value="year">Newest first</option>
        <option value="title">Title (A–Z)</option>
      </select>
    </div>
  );
}
