import { useRef, useState, useEffect } from "react";
import { Link } from "react-router";
import {
  type AniListAnime,
  BoximeAiringStatusLabel,
  BoximeFormatLabel,
} from "../types/anime";
import { Icons } from "./icons/Icons.tsx";
import type { WatchlistEntry } from "../api/watchlist.ts";
import "../styles/animeCard.css";
import { useDialog } from "../hooks/useDialog.ts";
import Dialog from "./Dialog.tsx";
import { useAnimeActions } from "../hooks/useAnimeActions";
import { useNotificationContext } from "../context/notification/useNotificationContext";
import { FallBackPosterImage } from "./FallBackPosterImage.tsx";
import { LoadingStateImages } from "./LoadingStateImages.tsx";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";

type AnimeCardProps = {
  anime: AniListAnime;
  isCheckingSession: boolean;
  isReadOnly: boolean;
  isSignedIn: boolean;
  isInWatchlist: boolean;
  onAddToWatchlist: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist: (animeId: number) => Promise<void>;
  onSelect: (anime: AniListAnime, cardElement: HTMLElement) => void;
  watchlistEntry: WatchlistEntry | null;
  viewMode: "grid" | "list";
  updateError: string | null;
  setUpdateError: (error: string | null) => void;
  isFavorited: boolean;
  onAddToFavorites: (animeId: number) => Promise<void>;
  onRemoveFromFavorites: (animeId: number) => Promise<void>;
};

export function AnimeCard({
  anime,
  isCheckingSession,
  isReadOnly,
  isSignedIn,
  isInWatchlist,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  viewMode,
  onSelect,
  watchlistEntry,
  setUpdateError,
  isFavorited: initialIsFavorited,
  onAddToFavorites,
  onRemoveFromFavorites,
}: AnimeCardProps) {
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const posterRef = useRef<HTMLImageElement | null>(null);

  const [posterFailedToLoadState, setPosterFailedToLoad] = useState(false);
  const [isPosterLoading, setIsPosterLoading] = useState(false);

  const dialog = useDialog();

  const [confirmationAction, setConfirmationAction] = useState<
    "remove-watchlist" | "remove-favorite" | null
  >(null);

  const { showNotification } = useNotificationContext();
  const { isMobile } = useWatchlistContext();

  const {
    isUpdatingWatchlist,
    isUpdatingFavorite,
    handleWatchlistToggle,
    isFavorited,
    watchlistError,
    setWatchlistError,
    handleFavoriteToggle,
    favoriteError,
    setFavoriteError,
  } = useAnimeActions({
    animeId: anime.id,
    isInWatchlist,
    onAddToWatchlist,
    onRemoveFromWatchlist,
    onAddToFavorites,
    onRemoveFromFavorites,
    isFavorited: initialIsFavorited,
  });

  function requestWatchlistRemoval() {
    setUpdateError(null);
    setWatchlistError("");
    console.log("requestWatchlistRemoval called, errors resetting");

    setConfirmationAction("remove-watchlist");
    dialog.open();
  }

  function requestFavoriteRemoval() {
    setUpdateError(null);
    setFavoriteError("");

    setConfirmationAction("remove-favorite");
    dialog.open();
  }

  async function handleConfirmation() {
    if (confirmationAction === "remove-watchlist") {
      const success = await handleWatchlistToggle();

      if (!success) {
        showNotification("Could not remove anime from watchlist.", "error");
        return;
      }
    }

    if (confirmationAction === "remove-favorite") {
      const success = await handleFavoriteToggle();

      if (!success) {
        showNotification("Could not remove anime from favorites.", "error");
        return;
      }
    }

    dialog.close();
    showNotification(
      confirmationAction === "remove-watchlist"
        ? "Anime removed from watchlist."
        : "Anime removed from favorites.",
      "success",
    );
    setConfirmationAction(null);
  }

  function openAnimeDetails() {
    if (detailsRef.current) {
      onSelect(anime, detailsRef.current);
    }
  }

  useEffect(() => {
    const image = posterRef.current;

    if (!image) return;

    if (image.complete) {
      if (image.naturalWidth > 0) {
        setIsPosterLoading(false);
      } else {
        setPosterFailedToLoad(true);
        setIsPosterLoading(false);
      }
    } else {
      setIsPosterLoading(true);
    }
  }, []);

  function renderConfirmationDialog() {
    const isRemovingWatchlist = confirmationAction === "remove-watchlist";

    const isConfirming = isRemovingWatchlist
      ? isUpdatingWatchlist
      : isUpdatingFavorite;

    return (
      <Dialog
        dialogRef={dialog.dialogRef}
        onClose={dialog.close}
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

        <div className="dialog-error-and-actions-container">
          {(isRemovingWatchlist ? watchlistError : favoriteError) && (
            <div className="dialog-error-container">
              <p className="dialog-error-message" role="alert">
                Error: {isRemovingWatchlist ? watchlistError : favoriteError}
              </p>
            </div>
          )}

          <div className="anime-card-dialog-button-container">
            <button
              className="anime-card-dialog-cancel-button"
              type="button"
              onClick={() => {
                dialog.close();
                setConfirmationAction(null);
              }}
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

  if (viewMode === "grid") {
    return (
      <>
        <article
          className="anime-card"
          tabIndex={0}
          ref={detailsRef}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openAnimeDetails();
            }
          }}
          onClick={() => {
            openAnimeDetails();
          }}
        >
          <div className="anime-poster">
            {posterFailedToLoadState ||
            !anime.coverImage.large ||
            !anime.coverImage.extraLarge ? (
              <FallBackPosterImage />
            ) : (
              <>
                <img
                  ref={posterRef}
                  className={`anime-poster-image ${isPosterLoading ? "loading" : ""}`}
                  src={anime.coverImage.extraLarge ?? anime.coverImage.large}
                  alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                  onLoad={() => setIsPosterLoading(false)}
                  onError={() => {
                    setPosterFailedToLoad(true);
                    setIsPosterLoading(false);
                  }}
                />

                {isPosterLoading && (
                  <LoadingStateImages
                    textContent={`${isMobile ? "" : "Loading..."}`}
                    className={`anime-poster-loading-state ${isMobile ? "mobile" : ""}`}
                  />
                )}
              </>
            )}
          </div>

          <div
            className="anime-details"
            role="button"
            aria-label={`View details for ${anime.title.english ?? anime.title.romaji}`}
          >
            <h3 className="anime-title">
              {anime.title.english ?? anime.title.romaji}
            </h3>

            <div className="anime-format-and-year">
              <span className="anime-format">
                {anime.format ? BoximeFormatLabel[anime.format] : "No Source"}
              </span>

              <span className="anime-year">
                {anime.seasonYear ?? "No Info"}
              </span>
            </div>

            <span className="anime-rating">
              {anime.averageScore !== null
                ? `★ ${(anime.averageScore / 10).toFixed(1)}`
                : "No score"}
            </span>

            <span className="anime-genres">
              {anime.genres?.slice(0, 3).join(" · ")}
            </span>

            <span className="anime-airing-status">
              {anime.status
                ? `Status: ${BoximeAiringStatusLabel[anime.status]}`
                : "Status unknown"}
            </span>

            <span
              className={
                isInWatchlist
                  ? `anime-watchlist-status ${watchlistEntry?.status.toLowerCase()}`
                  : "anime-watchlist-status not-on-list"
              }
            >
              {isInWatchlist ? `${watchlistEntry?.status}` : "Not on list"}
            </span>
          </div>

          <div className="anime-card-actions">
            {isReadOnly ? (
              <button
                className={
                  isInWatchlist
                    ? "remove-from-watchlist-button"
                    : "add-to-watchlist-button"
                }
                type="button"
                disabled
                title="Watchlist actions are disabled while using sample data."
              >
                Demo only
              </button>
            ) : isCheckingSession ? (
              <button
                className={
                  isInWatchlist
                    ? "remove-from-watchlist-button"
                    : "add-to-watchlist-button"
                }
                type="button"
                disabled
              >
                Checking account…
              </button>
            ) : isSignedIn ? (
              <>
                <div className="anime-card-actions-buttons">
                  <button
                    className={
                      isInWatchlist
                        ? "remove-from-watchlist-button"
                        : "add-to-watchlist-button"
                    }
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      if (isInWatchlist) {
                        requestWatchlistRemoval();
                      } else {
                        void handleWatchlistToggle();
                      }
                    }}
                    disabled={isUpdatingWatchlist}
                    aria-busy={isUpdatingWatchlist}
                    aria-label={`${isInWatchlist ? "Remove from" : "Add to"} watchlist: ${anime.title.english ?? anime.title.romaji}`}
                  >
                    {isUpdatingWatchlist ? (
                      <div className="anime-card-update-state"></div>
                    ) : (
                      <Icons
                        name={
                          isInWatchlist
                            ? "remove-from-watchlist"
                            : "add-to-watchlist"
                        }
                        className={
                          isInWatchlist
                            ? "remove-from-watchlist-icon"
                            : "add-to-watchlist-icon"
                        }
                      />
                    )}
                  </button>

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
                          isFavorited
                            ? "remove-from-favorites"
                            : "add-to-favorites"
                        }
                        className={
                          isFavorited
                            ? "remove-from-favorites-icon"
                            : "add-to-favorites-icon"
                        }
                      />
                    )}
                  </button>
                </div>

                <div className="anime-card-error-container">
                  {" "}
                  {(watchlistError || favoriteError) && (
                    <p className="anime-card-error" role="alert">
                      {watchlistError || favoriteError}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <Link
                onClick={(event) => {
                  event.stopPropagation();
                }}
                className="sign-in-prompt-button"
                to="/login"
              >
                Sign in to add
              </Link>
            )}
          </div>
        </article>
        {renderConfirmationDialog()}
      </>
    );
  } else {
    return (
      <>
        <article
          className="anime-card"
          tabIndex={0}
          onClick={() => {
            openAnimeDetails();
          }}
        >
          <div className="anime-poster">
            {posterFailedToLoadState ||
            !anime.coverImage.large ||
            !anime.coverImage.extraLarge ? (
              <FallBackPosterImage compact={true} textContent="No poster." />
            ) : (
              <>
                <img
                  ref={posterRef}
                  className={`anime-poster-image ${isPosterLoading ? "loading" : ""}`}
                  src={anime.coverImage.extraLarge ?? anime.coverImage.large}
                  alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                  onError={() => setPosterFailedToLoad(true)}
                  onLoad={() => setIsPosterLoading(false)}
                />

                {isPosterLoading && (
                  <LoadingStateImages
                    textContent={`${isMobile ? "" : "Loading..."}`}
                    className={`anime-poster-loading-state ${isMobile ? "mobile" : ""}`}
                  />
                )}
              </>
            )}
          </div>

          <div
            className="anime-details"
            ref={detailsRef}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openAnimeDetails();
              }
            }}
            role="button"
            aria-label={`View details for ${anime.title.english ?? anime.title.romaji}`}
          >
            <div className="anime-title-and-error-container">
              {" "}
              <h3 className="anime-title">
                {anime.title.english ?? anime.title.romaji}
              </h3>
              <div className="anime-card-error-container">
                {" "}
                {(watchlistError || favoriteError) && (
                  <p className="anime-card-error" role="alert">
                    {watchlistError || favoriteError}
                  </p>
                )}
              </div>
            </div>

            <div className="anime-info">
              <span className="anime-format">
                {anime.format ? BoximeFormatLabel[anime.format] : "No Source"}
              </span>

              <span className="anime-year">
                {anime.seasonYear ?? "Year unknown"}
              </span>

              <span className="anime-rating">
                {anime.averageScore !== null
                  ? `★ ${(anime.averageScore / 10).toFixed(1)}`
                  : "No score"}
              </span>

              <span className="anime-genres">
                {anime.genres?.slice(0, 3).join(" · ")}
              </span>

              <span className="anime-airing-status">
                Status:{" "}
                {anime.status
                  ? BoximeAiringStatusLabel[anime.status]
                  : "Status unknown"}
              </span>

              <span
                className={
                  isInWatchlist
                    ? `anime-watchlist-status ${watchlistEntry?.status.toLowerCase()}`
                    : "anime-watchlist-status not-on-list"
                }
              >
                {isInWatchlist ? `${watchlistEntry?.status}` : "Not on list"}
              </span>
            </div>
          </div>

          <div className="anime-card-actions">
            {isReadOnly ? (
              <button
                className={
                  isInWatchlist
                    ? "remove-from-watchlist-button"
                    : "add-to-watchlist-button"
                }
                type="button"
                disabled
                title="Watchlist actions are disabled while using sample data."
              >
                Demo only
              </button>
            ) : isCheckingSession ? (
              <button
                className={
                  isInWatchlist
                    ? "remove-from-watchlist-button"
                    : "add-to-watchlist-button"
                }
                type="button"
                disabled
              >
                Checking account…
              </button>
            ) : isSignedIn ? (
              <div className="anime-card-actions-buttons">
                <button
                  className={
                    isInWatchlist
                      ? "remove-from-watchlist-button"
                      : "add-to-watchlist-button"
                  }
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    if (isInWatchlist) {
                      requestWatchlistRemoval();
                    } else {
                      void handleWatchlistToggle();
                    }
                  }}
                  disabled={isUpdatingWatchlist}
                  aria-busy={isUpdatingWatchlist}
                  aria-label={`${isInWatchlist ? "Remove from" : "Add to"} watchlist: ${anime.title.english ?? anime.title.romaji}`}
                >
                  {isUpdatingWatchlist ? (
                    <div className="anime-card-update-state"></div>
                  ) : (
                    <Icons
                      name={
                        isInWatchlist
                          ? "remove-from-watchlist"
                          : "add-to-watchlist"
                      }
                      className={
                        isInWatchlist
                          ? "remove-from-watchlist-icon"
                          : "add-to-watchlist-icon"
                      }
                    />
                  )}
                </button>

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
                        isFavorited
                          ? "remove-from-favorites"
                          : "add-to-favorites"
                      }
                      className={
                        isFavorited
                          ? "remove-from-favorites-icon"
                          : "add-to-favorites-icon"
                      }
                    />
                  )}
                </button>
              </div>
            ) : (
              <Link
                onClick={(event) => {
                  event.stopPropagation();
                }}
                className="sign-in-prompt-button"
                to="/login"
              >
                <p>Sign in</p>
              </Link>
            )}
          </div>
        </article>
        {renderConfirmationDialog()}
      </>
    );
  }
}
