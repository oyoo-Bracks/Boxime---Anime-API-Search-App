import { useState } from "react";
import { useNotificationContext } from "../context/notification/useNotificationContext";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext";

type UseAnimeActionsProps = {
  animeId: number;
  isInWatchlist?: boolean;
  onAddToWatchlist?: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist?: (animeId: number) => Promise<void>;
  onAddToFavorites?: (animeId: number) => Promise<void>;
  onRemoveFromFavorites?: (animeId: number) => Promise<void>;
  isFavorited?: boolean;
};

export function useAnimeActions({
  animeId,
  isInWatchlist = false,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  onAddToFavorites,
  onRemoveFromFavorites,
  isFavorited: initialIsFavorited = false,
}: UseAnimeActionsProps) {
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);
  const [watchlistMessage, setWatchlistMessage] = useState("");

  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);

  const [favoriteError, setFavoriteError] = useState("");

  const [watchlistError, setWatchlistError] = useState("");

  const isFavorited = initialIsFavorited;

  const {setError: setWatchlistErrorNative } =
    useWatchlistContext();

  const { showNotification } = useNotificationContext();

  async function handleWatchlistToggle(): Promise<boolean> {
    setIsUpdatingWatchlist(true);
    setWatchlistError("");
    setFavoriteError("");
    setWatchlistErrorNative(null);

    try {
      if (isInWatchlist) {
        if (!onRemoveFromWatchlist) return false;
        await onRemoveFromWatchlist(animeId);
      } else {
        if (!onAddToWatchlist) return false;
        await onAddToWatchlist(animeId);
        showNotification("Anime added to watchlist.", "success");
      }

      return true;
    } catch (error) {
      setWatchlistError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist.",
      );

      if (!isInWatchlist) {
        showNotification("Could not add anime to watchlist.", "error");
      }

      return false;
    } finally {
      setIsUpdatingWatchlist(false);
    }
  }

  async function handleFavoriteToggle(): Promise<boolean> {
    setIsUpdatingFavorite(true);
    setFavoriteError("");
    setWatchlistError("");
    setWatchlistErrorNative(null);

    try {
      if (isFavorited) {
        if (!onRemoveFromFavorites) return false;

        await onRemoveFromFavorites(animeId);
      } else {
        if (!onAddToFavorites) return false;

        await onAddToFavorites(animeId);
        showNotification("Anime added to favorites.", "success");
      }

      return true;
    } catch (error) {
      setFavoriteError(
        error instanceof Error
          ? error.message
          : "Could not update your favorites.",
      );
      if (!isFavorited) {
        showNotification("Could not add anime to favorites.", "error");
      }

      return false;
    } finally {
      setIsUpdatingFavorite(false);
    }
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
    favoriteError,
    setFavoriteError,
  };
}
