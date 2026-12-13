import type {useAnimeCatalog} from "../hooks/useAnimeCatalog";
import "../styles/resultCount.css";

type ResultCountProps = {
  animeToDisplay: ReturnType<typeof useAnimeCatalog>["animeToDisplay"];
};

export function ResultCount({ animeToDisplay }: ResultCountProps) {
  return (
    <span className="result-count">
      {animeToDisplay.length} {animeToDisplay.length === 1 ? "title" : "titles"}
    </span>
  );
}
