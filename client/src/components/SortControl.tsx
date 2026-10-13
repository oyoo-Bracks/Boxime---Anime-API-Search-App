import type { AnimeSort } from "../types/anime";

type SortControlProps = {
  sortBy: AnimeSort;
  onSortChange: (sort: AnimeSort) => void;
};

function SortControl({ sortBy, onSortChange }: SortControlProps) {
  return (
    <div className="sort-control">
      <label htmlFor="anime-sort">Sort by:</label>
      <select
        id="anime-sort"
        value={sortBy}
        onChange={(event) => onSortChange(event.target.value as AnimeSort)}
      >
        <option value="score">Highest score</option>
        <option value="year">Newest first</option>
        <option value="title">Title (A&ndash;Z)</option>
      </select>
    </div>
  );
}

export default SortControl;
