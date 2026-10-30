import type { AnimeSortOptions } from "../types/anime";
import { Icons } from "./icons/Icons.tsx";
import { useState } from "react";
type SortControlProps = {
  sortOption: AnimeSortOptions;
  onSortChange: (option: AnimeSortOptions) => void;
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
            onSortChange(event.target.value as AnimeSortOptions)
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
          <option value="score">`Highest score</option>
          <option value="trending">Trending</option>
          <option value="year">Newest first</option>
          <option value="title">Title (A–Z)</option>
        </select>

        <Icons name="options-close"  className= {isSelectOpen ? "options-opened-icon" : "options-closed-icon"}/>
      </div>
    </div>
  );
}
