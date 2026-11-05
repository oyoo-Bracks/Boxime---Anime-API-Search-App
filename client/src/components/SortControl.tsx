import type { BoximeSortOptions } from "../types/anime";
import { useState } from "react";
type SortControlProps = {
  sortOption: BoximeSortOptions;
  onSortChange: (option: BoximeSortOptions) => void;
};

export function SortControl({ sortOption, onSortChange }: SortControlProps) {
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  return (
    <div className="sort-control">
      <label htmlFor="anime-sort">Sort by:</label>

      <div className="select-container">
        <select
          id="anime-sort"
          className={isSelectOpen ? "opened-option" : "closed-option"}
          value={sortOption}
          onChange={(event) =>
            onSortChange(event.target.value as BoximeSortOptions)
          }
          onBlur={() => setIsSelectOpen(false)}
          onClick={() => {
            if (isSelectOpen) {
              setIsSelectOpen(false);
            } else {
              setIsSelectOpen(true);
            }
          }}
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
