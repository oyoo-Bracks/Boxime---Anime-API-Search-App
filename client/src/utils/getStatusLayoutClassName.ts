import type { WatchlistDisplayStatus } from "../hooks/useWatchlistController.ts";
 export function getStatusLayoutClassName(
    displayedStatus: WatchlistDisplayStatus[],
  ) {
    const length = displayedStatus.length;

    if (displayedStatus.includes("all")) return "";
    if (length === 1) return "single-status";
    if (length === 2) return "two-statuses";
    if (length === 3) return "three-statuses";
    if (length === 4) return "four-statuses";

    return "";
  }