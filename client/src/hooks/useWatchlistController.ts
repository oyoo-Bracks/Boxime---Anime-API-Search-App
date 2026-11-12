import { useState } from "react";

export type WatchlistDisplayStatus =
  | "all"
  | "completed"
  | "watching"
  | "planning"
  | "paused"
  | "dropped";

export function useWatchlistController() {
  const [operationMode, setOperationMode] = useState<"normal" | "organize">(
    "normal",
  );

  const [entryCardViewMode, setEntryCardViewMode] = useState<
    "compact" | "card"
  >("compact");

  const [displayedStatus, setDisplayedStatus] = useState<
    WatchlistDisplayStatus[]
  >(["all"]);

  const [searchMode, setSearchMode] = useState<"watchlist" | "anilist">(
    "watchlist",
  );

  function handleDisplayedStatusChange(status: WatchlistDisplayStatus) {
    if (status === "all") {
      setDisplayedStatus(["all"]);
      return;
    }

    const updatedStatuses = displayedStatus.filter(
      (currentStatus) => currentStatus !== "all",
    );

    const newStatuses = updatedStatuses.includes(status)
      ? updatedStatuses.filter((currentStatus) => currentStatus !== status)
      : [...updatedStatuses, status];

    setDisplayedStatus(newStatuses.length > 0 ? newStatuses : ["all"]);
  }

  return {
    operationMode,
    setOperationMode,
    displayedStatus,
    setDisplayedStatus,
    searchMode,
    setSearchMode,
    handleDisplayedStatusChange,
    entryCardViewMode,
    setEntryCardViewMode,
  };
}
