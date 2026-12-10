import { useState, useCallback } from "react";

export type WatchlistDisplayStatus =
  | "all"
  | "completed"
  | "watching"
  | "planning"
  | "paused"
  | "dropped";

const allStatuses: Exclude<WatchlistDisplayStatus, "all">[] = [
  "watching",
  "planning",
  "completed",
  "paused",
  "dropped",
];
export function useWatchlistController() {
  const [operationMode, setOperationMode] = useState<"normal" | "organize">(
    "normal",
  );

  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [entryCardViewMode, setEntryCardViewMode] = useState<
    "compact" | "card"
  >("compact");

  const [displayedStatus, setDisplayedStatus] = useState<
    WatchlistDisplayStatus[]
  >(["all"]);

  const [isDisplayedStatusAutomatic, setIsDisplayedStatusAutomatic] =
    useState(false);

  const [searchMode, setSearchMode] = useState<"watchlist" | "anilist">(
    "watchlist",
  );

  const [isAllManuallySelected, setIsAllManuallySelected] = useState(false);

  function handleDisplayedStatusChange(status: WatchlistDisplayStatus) {
    setIsDisplayedStatusAutomatic(false);

    if (status === "all") {
      setDisplayedStatus(["all"]);
      setIsAllManuallySelected(true);
      return;
    }

    const updatedStatuses = displayedStatus.filter(
      (currentStatus) => currentStatus !== "all",
    );

    const newStatuses = updatedStatuses.includes(status)
      ? updatedStatuses.filter((currentStatus) => currentStatus !== status)
      : [...updatedStatuses, status];

    const allStatusesSelected = allStatuses.every((status) =>
      newStatuses.includes(status),
    );

    if (newStatuses.length === 0 || allStatusesSelected) {
      setDisplayedStatus(["all"]);
      setIsAllManuallySelected(true);
      return;
    }

    setDisplayedStatus(newStatuses);
    setIsAllManuallySelected(false);
  }

  function handleMobileDisplayedStatusChange(status: WatchlistDisplayStatus) {
    setDisplayedStatus([status]);
    setIsDisplayedStatusAutomatic(false);
    setIsAllManuallySelected(status === "all");
  }

  function handleSectionHeaderClick(
    status: Exclude<WatchlistDisplayStatus, "all">,
  ) {
    const isAlreadySelected =
      displayedStatus.length === 1 && displayedStatus[0] === status;

    setDisplayedStatus(isAlreadySelected ? ["all"] : [status]);
    setIsDisplayedStatusAutomatic(false);
    setIsAllManuallySelected(isAlreadySelected);
  }

  const handleAutomaticDisplayedStatusChange = useCallback(
    (statuses: Exclude<WatchlistDisplayStatus, "all">[]) => {
      setDisplayedStatus(statuses.length > 0 ? statuses : ["all"]);
      setIsDisplayedStatusAutomatic(statuses.length > 0);
    },
    [],
  );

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
    isDisplayedStatusAutomatic,
    handleAutomaticDisplayedStatusChange,
    isAllManuallySelected,
    setIsAllManuallySelected,
    handleSectionHeaderClick,
    handleMobileDisplayedStatusChange,
    showFavoritesOnly,
    setShowFavoritesOnly,
  };
}
