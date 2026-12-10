import {
  type AniListAnime,
  BoximeAiringStatusLabel,
  BoximeFormatLabel,
  type WatchlistSortOptions,
} from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { useState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { Icons } from "./icons/Icons";
import { useAnimeActions } from "../hooks/useAnimeActions";
import { useDialog } from "../hooks/useDialog";
import { dateDisplayFormat } from "../utils/dateDisplayFormat";
import Dialog from "./Dialog";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";
import { useFavoritesContext } from "../context/favorites/useFavoritesContext";
import { FallBackPosterImage } from "./FallBackPosterImage";
import { LoadingStateImages } from "./LoadingStateImages.tsx";

type AnimeEntryCardProps = {
  anime: AniListAnime;
  entry: WatchlistEntry;
  onSelected: () => void;
  onDelete: () => Promise<void>;
  watchlistSortOptions: WatchlistSortOptions;
  operationMode: "normal" | "organize";
  skipWatchlistDeleteConfirmation: boolean;
  setSkipWatchlistDeleteConfirmation: (value: boolean) => void;
  skipFavoriteRemovalConfirmation: boolean;
  setSkipFavoriteRemovalConfirmation: (value: boolean) => void;
};

export function AnimeEntryCard({
  anime,
  entry,
  onSelected,
  watchlistSortOptions,
  operationMode,
  onDelete,
  skipWatchlistDeleteConfirmation,
  setSkipWatchlistDeleteConfirmation,
  skipFavoriteRemovalConfirmation,
  setSkipFavoriteRemovalConfirmation,
}: AnimeEntryCardProps) {
  const [entryPosterFailedToLoadState, setEntryPosterFailedToLoadState] =
    useState(false);

  const posterRef = useRef<HTMLImageElement | null>(null);

  const [isPosterLoading, setIsPosterLoading] = useState(false);

  const dialog = useDialog();

  const { favorites, handleAddToFavorites, handleRemoveFromFavorites } =
    useFavoritesContext();

  const [confirmationAction, setConfirmationAction] = useState<
    "remove-watchlist" | "remove-favorite" | null
  >(null);

  const [dontAskAgain, setDontAskAgain] = useState(false);

  const { entryCardViewMode, isMobile } = useWatchlistContext();

  const {
    isFavorited,
    isUpdatingFavorite,
    handleFavoriteToggle,
    isUpdatingWatchlist,
    handleWatchlistToggle,
    watchlistError,
    setWatchlistError,
    favoriteError,
    setFavoriteError,
  } = useAnimeActions({
    animeId: anime.id,
    isInWatchlist: true,
    onRemoveFromWatchlist: onDelete,
    isFavorited: favorites.some((favorite) => favorite.anime_id === anime.id),
    onAddToFavorites: handleAddToFavorites,
    onRemoveFromFavorites: handleRemoveFromFavorites,
  });

  function requestWatchlistRemoval() {
    setWatchlistError("");
    setFavoriteError("");

    if (skipWatchlistDeleteConfirmation) {
      void handleWatchlistToggle();
      return;
    }

    setConfirmationAction("remove-watchlist");
    setDontAskAgain(false);
    dialog.open();
  }

  function requestFavoriteRemoval() {
    setFavoriteError("");
    setWatchlistError("");

    if (skipFavoriteRemovalConfirmation) {
      handleFavoriteToggle();
      return;
    }

    setConfirmationAction("remove-favorite");
    setDontAskAgain(false);
    dialog.open();
  }

  async function handleConfirmation() {
    if (confirmationAction === "remove-watchlist") {
      const success = await handleWatchlistToggle();

      if (!success) return;

      if (dontAskAgain) {
        setSkipWatchlistDeleteConfirmation(true);
      }
    }

    if (confirmationAction === "remove-favorite") {
      const success = await handleFavoriteToggle();

      if (!success) return;

      if (dontAskAgain) {
        setSkipFavoriteRemovalConfirmation(true);
      }
    }

    dialog.close();
    setConfirmationAction(null);
    setDontAskAgain(false);
  }

  function handleCancelConfirmation() {
    dialog.close();
    setConfirmationAction(null);
    setDontAskAgain(false);
    setWatchlistError("");
    setFavoriteError("");
  }

  function renderConfirmationDialog() {
    const isRemovingWatchlist = confirmationAction === "remove-watchlist";
    const isConfirming = isRemovingWatchlist
      ? isUpdatingWatchlist
      : isUpdatingFavorite;

    return (
      <Dialog
        dialogRef={dialog.dialogRef}
        onClose={handleCancelConfirmation}
        showCloseButton={false}
        className="anime-card-confirmation-dialog"
      >
        <h2 className="anime-card-dialog-confirmation-title">
          {isRemovingWatchlist
            ? "Remove from watchlist?"
            : "Remove from favorites?"}
        </h2>

        <p className="anime-card-dialog-anime-title">
          {anime.title.english ?? anime.title.romaji}
        </p>

        <p className="anime-card-dialog-confirmation-message">
          Are you sure you want to{" "}
          {isRemovingWatchlist
            ? "remove this anime from your watchlist"
            : "remove this anime from your favorites"}
          ?
        </p>

        <label className="dont-ask-again-label">
          <input
            className="dont-ask-again-checkbox"
            type="checkbox"
            checked={dontAskAgain}
            onChange={(event) => setDontAskAgain(event.target.checked)}
          />
          Don't ask me again
        </label>

        <div className="dialog-error-and-actions-container">
          {isRemovingWatchlist && watchlistError && (
            <div className="dialog-error-container">
              <p className="dialog-error-message" role="alert">
                Error: {watchlistError}
              </p>
            </div>
          )}

          {!isRemovingWatchlist && favoriteError && (
            <div className="dialog-error-container">
              <p className="dialog-error-message" role="alert">
                Error: {favoriteError}
              </p>
            </div>
          )}

          <div className="anime-card-dialog-button-container">
            <button
              className="anime-card-dialog-cancel-button"
              type="button"
              onClick={handleCancelConfirmation}
              disabled={isConfirming}
            >
              Cancel
            </button>

            <button
              className="anime-card-dialog-confirm-button"
              type="button"
              onClick={() => void handleConfirmation()}
              disabled={isConfirming}
            >
              {isConfirming ? "Removing..." : "Confirm"}
            </button>
          </div>
        </div>
      </Dialog>
    );
  }

  useEffect(() => {
    const image = posterRef.current;

    if (!image) return;

    if (image.complete) {
      if (image.naturalWidth > 0) {
        setIsPosterLoading(false);
      } else {
        setEntryPosterFailedToLoadState(true);
        setIsPosterLoading(false);
      }
    } else {
      setIsPosterLoading(true);
    }
  }, []);

  // ++++++++++++++++

  return (
    <article
      className={`anime-entry-card ${entryCardViewMode === "card" ? "card-view" : "list-view"}`}
      onClick={onSelected}
    >
      <div className="anime-entry-poster">
        {entryPosterFailedToLoadState || !anime.coverImage.large ? (
          <FallBackPosterImage
            compact={entryCardViewMode !== "card"}
            textContent={`${entryCardViewMode === "card" ? "No poster available" : "No poster."}`}
          />
        ) : (
          <>
            <img
              ref={posterRef}
              className={`anime-entry-poster-image ${isPosterLoading ? "loading" : ""}`}
              src={anime.coverImage.extraLarge ?? anime.coverImage.large}
              alt="Anime Poster"
              onError={() => {
                setEntryPosterFailedToLoadState(true);
                setIsPosterLoading(false);
              }}
              onLoad={() => setIsPosterLoading(false)}
            />

            {isPosterLoading && (
              <LoadingStateImages
                textContent={`${isMobile || entryCardViewMode !== "card" ? "" : "Loading..."}`}
                className={`anime-poster-loading-state ${isMobile || entryCardViewMode !== "card" ? "mobile" : ""}`}
              />
            )}
          </>
        )}
        {isMobile && entryCardViewMode === "card" && (
          <span className="anime-entry-rating-mobile-card">
            {anime.averageScore !== null
              ? `★ ${(anime.averageScore / 10).toFixed(1)}`
              : "No score"}
          </span>
        )}
      </div>
      <div
        className={`anime-entry-data ${entryCardViewMode === "card" ? "card-view" : "list-view"}`}
      >
        <span className="anime-entry-title">
          {anime.title.english ?? anime.title.romaji}
        </span>
        <div className="anime-entry-genres-and-rating">
          <span className="anime-entry-genres">
            {anime.genres?.slice(0, 3).join(", ") || "No genres available"}
          </span>
          {(!isMobile || entryCardViewMode === "compact") && (
            <span className="anime-entry-rating">
              {anime.averageScore !== null
                ? `★ ${(anime.averageScore / 10).toFixed(1)}`
                : "No score"}
            </span>
          )}
        </div>

        <span className="anime-entry-year">
          {anime.seasonYear || "No year available"}
        </span>
        <span className="anime-entry-format">
          {anime.format
            ? BoximeFormatLabel[anime.format]
            : "No format available"}
        </span>
        <span className="anime-entry-airing-status">
          {anime.status
            ? "Status: " + BoximeAiringStatusLabel[anime.status]
            : "No status available"}
        </span>
        <span
          className={`anime-entry-watchlist-status ${entry.status.toLowerCase()}`}
        >
          {entry.status || "No watchlist status available"}
        </span>

        <span className="anime-entry-progress">
          {!anime.episodes
            ? "No episodes available"
            : !entry.progress
              ? "Not started"
              : `${entry.progress} / ${anime.episodes}`}
        </span>

        {watchlistSortOptions === "recentlyAdded" && (
          <span className="entry-crud-date anime-entry-date-added">
            {entry.added_at
              ? `Added: ${dateDisplayFormat(entry.added_at)}`
              : "No date added available"}
          </span>
        )}

        {watchlistSortOptions === "recentlyUpdated" && (
          <span className="entry-crud-date anime-entry-date-updated">
            {entry.updated_at
              ? `Updated: ${dateDisplayFormat(entry.updated_at)}`
              : "No date added available"}
          </span>
        )}

        {operationMode === "organize" && (
          <div className="anime-entry-organize-actions-and-errors-container">
            {confirmationAction === null && (
              <div className="entry-card-error-message" role="alert">
                {favoriteError && (
                  <p className="entry-card-error-message" role="alert">
                    Error: {favoriteError}
                  </p>
                )}

                {watchlistError && (
                  <p className="entry-card-error-message" role="alert">
                    Error: {watchlistError}
                  </p>
                )}
              </div>
            )}

            <div
              onClick={(event) => event.stopPropagation()}
              className="anime-entry-organize-handle"
            >
              <button
                className={
                  isFavorited
                    ? "remove-from-favorites-button"
                    : "add-to-favorites-button"
                }
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  if (isFavorited) {
                    requestFavoriteRemoval();
                  } else {
                    handleFavoriteToggle();
                  }
                }}
                disabled={isUpdatingFavorite}
                aria-busy={isUpdatingFavorite}
                aria-pressed={isFavorited}
                aria-label={`${isFavorited ? "Remove" : "Add"} ${anime.title.english ?? anime.title.romaji} ${isFavorited ? "from" : "to"} favorites`}
                title={
                  isFavorited ? "Remove from favorites" : "Add to favorites"
                }
              >
                {isUpdatingFavorite ? (
                  <div className="anime-card-update-state"></div>
                ) : (
                  <Icons
                    name={
                      isFavorited ? "remove-from-favorites" : "add-to-favorites"
                    }
                    className={
                      isFavorited
                        ? "remove-from-favorites-icon"
                        : "add-to-favorites-icon"
                    }
                  />
                )}
              </button>

              <button
                className="remove-from-watchlist-button"
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  requestWatchlistRemoval();
                }}
                aria-label={`Remove ${anime.title.english ?? anime.title.romaji} from watchlist`}
                title="Remove from watchlist"
              >
                {isUpdatingWatchlist ? (
                  <div className="anime-card-update-state"></div>
                ) : (
                  <Trash2 size={20} />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      {renderConfirmationDialog()}
    </article>
  );
}
