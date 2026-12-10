import { Icons } from "./icons/Icons.tsx";
import "../styles/viewToggle.css";

type ViewToggleProps = {
  viewMode: "grid" | "list";
  setViewMode: (mode: "grid" | "list") => void;
};

export function ViewToggle({ viewMode, setViewMode }: ViewToggleProps) {
  return (
    <div className="view-toggle" role="group" aria-label="Anime display mode">
      <button
        type="button"
        aria-pressed={viewMode === "grid"}
        onClick={() => setViewMode("grid")}
      >
        <Icons name="grid-icon" className="grid-icon" />
        Grid
      </button>
      <button
        type="button"
        aria-pressed={viewMode === "list"}
        onClick={() => setViewMode("list")}
      >
        <Icons name="list-icon" className="list-icon" />
        List
      </button>
    </div>
  );
}
