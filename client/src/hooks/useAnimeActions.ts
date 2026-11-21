import { useState } from "react";

type UseAnimeActionsProps = {
  animeId: number;
  isInWatchlist?: boolean;
  onAddToWatchlist?: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist?: (animeId: number) => Promise<void>;
};

export function useAnimeActions({
  animeId,
  isInWatchlist = false,
  onAddToWatchlist,
  onRemoveFromWatchlist,
}: UseAnimeActionsProps) {
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);
  const [watchlistMessage, setWatchlistMessage] = useState("");

  const isUpdatingFavorite = false;

  const [watchlistError, setWatchlistError] = useState("");

  const [isFavorited, setIsFavorited] = useState(false);

  async function handleWatchlistToggle(): Promise<boolean> {
    setIsUpdatingWatchlist(true);
    setWatchlistError("");

    try {
      if (isInWatchlist) {
        if (!onRemoveFromWatchlist) return false;
        await onRemoveFromWatchlist(animeId);
      } else {
        if (!onAddToWatchlist) return false;
        await onAddToWatchlist(animeId);
      }

      return true;
    } catch (error) {
      setWatchlistError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist.",
      );

      return false;
    } finally {
      setIsUpdatingWatchlist(false);
    }
  }

  function handleFavoriteToggle() {
    setIsFavorited((previous) => !previous);
  }

  return {
    isUpdatingWatchlist,
    isUpdatingFavorite,
    watchlistError,
    setWatchlistError,
    handleWatchlistToggle,
    isFavorited,
    handleFavoriteToggle,
    watchlistMessage,
    setWatchlistMessage,
  };
}
