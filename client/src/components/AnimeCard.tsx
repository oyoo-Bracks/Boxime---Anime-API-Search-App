import { useRef, useState } from "react";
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
import Dialog from "./dialog/Dialog";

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
}: AnimeCardProps) {
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [posterFailedToLoadState, setPosterFailedToLoad] = useState(false);
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);
  const [watchlistError, setWatchlistError] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);
  const [isAddingRemoving, setIsAddingRemoving] = useState(false);
  const [isMarkingUnmarkingFavorite, setIsMarkingUnmarkingFavorite] =
    useState(false);

  const dialog = useDialog();

  const [confirmationAction, setConfirmationAction] = useState<
    "remove-watchlist" | "remove-favorite" | null
  >(null);

  function requestWatchlistRemoval() {
    setConfirmationAction("remove-watchlist");
    dialog.open();
  }

  function requestFavoriteRemoval() {
    setConfirmationAction("remove-favorite");
    dialog.open();
  }

  async function handleConfirmation() {
    try {
      if (confirmationAction === "remove-watchlist") {
        setIsUpdatingWatchlist(true);
        setWatchlistError("");

        await onRemoveFromWatchlist(anime.id);
      }

      if (confirmationAction === "remove-favorite") {
        setIsMarkingUnmarkingFavorite(true);
        setIsFavorited(false);
      }

      dialog.close();
      setConfirmationAction(null);
    } catch (error) {
      setWatchlistError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist.",
      );
    } finally {
      setIsUpdatingWatchlist(false);
      setIsMarkingUnmarkingFavorite(false);
    }
  }

  async function handleWatchlistToggle() {
    if (isInWatchlist) {
      requestWatchlistRemoval();
      return;
    }

    setIsUpdatingWatchlist(true);
    setWatchlistError("");
    setIsAddingRemoving(true);

    try {
      await onAddToWatchlist(anime.id);
    } catch (error) {
      setWatchlistError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist.",
      );
    } finally {
      setIsUpdatingWatchlist(false);
      setIsAddingRemoving(false);
      setIsMarkingUnmarkingFavorite(false);
    }
  }

  function openAnimeDetails() {
    if (detailsRef.current) {
      onSelect(anime, detailsRef.current);
    }
  }

  function renderConfirmationDialog() {
    const isRemovingWatchlist = confirmationAction === "remove-watchlist";
    const isConfirming = isUpdatingWatchlist || isMarkingUnmarkingFavorite;

    return (
      <Dialog
        dialogRef={dialog.dialogRef}
        onClose={dialog.close}
        showCloseButton={false}
        className="confirmation-dialog"
      >
        <h2>
          {isRemovingWatchlist
            ? "Remove from watchlist?"
            : "Remove from favorites?"}
        </h2>

        <p>
          Are you sure you want to{" "}
          {isRemovingWatchlist
            ? "remove this anime from your watchlist"
            : "remove this anime from your favorites"}
          ?
        </p>
        <button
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
          type="button"
          onClick={() => void handleConfirmation()}
          disabled={isConfirming}
        >
          {isConfirming ? "Removing..." : "Confirm"}
        </button>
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
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              event.target.closest(".anime-card-actions")
            ) {
              return;
            }
            openAnimeDetails();
          }}
        >
          <div className="anime-poster">
            {posterFailedToLoadState || !anime.coverImage.large ? (
              <div className="card-poster-fallback" aria-hidden="true">
                <span>BOXIME</span>
                <span>No poster available</span>
              </div>
            ) : (
              <img
                className="anime-poster-image"
                src={anime.coverImage.large}
                alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                onError={() => setPosterFailedToLoad(true)}
              />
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
                {anime.seasonYear ?? "Year unknown"}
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

          <div
            className="anime-card-actions"
            onClick={(event) => event.stopPropagation()}
          >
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
                  onClick={() => void handleWatchlistToggle()}
                  disabled={isUpdatingWatchlist}
                  aria-busy={isUpdatingWatchlist}
                  aria-label={`${isInWatchlist ? "Remove from" : "Add to"} watchlist: ${anime.title.english ?? anime.title.romaji}`}
                >
                  {isAddingRemoving ? (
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
                  onClick={() => {
                    if (isFavorited) {
                      requestFavoriteRemoval();
                    } else {
                      setIsFavorited(true);
                    }
                  }}
                  aria-pressed={isFavorited}
                  aria-label={`${isFavorited ? "Remove" : "Add"} ${anime.title.english ?? anime.title.romaji} ${isFavorited ? "from" : "to"} favorites`}
                  title={
                    isFavorited ? "Remove from favorites" : "Add to favorites"
                  }
                >
                  {isMarkingUnmarkingFavorite ? (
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
              <Link className="sign-in-prompt-button" to="/login">
                Sign in to add
              </Link>
            )}

            {watchlistError && (
              <p className="anime-card-watchlist-message" role="status">
                {watchlistError}
              </p>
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
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              event.target.closest(".anime-card-actions")
            ) {
              return;
            }

            openAnimeDetails();
          }}
        >
          <div className="anime-poster">
            {posterFailedToLoadState || !anime.coverImage.large ? (
              <div className="card-poster-fallback" aria-hidden="true">
                <span>BOXIME</span>
                <span>No poster available</span>
              </div>
            ) : (
              <img
                className="anime-poster-image"
                src={anime.coverImage.large}
                alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                onError={() => setPosterFailedToLoad(true)}
              />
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
            <h3 className="anime-title">
              {anime.title.english ?? anime.title.romaji}
            </h3>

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
                Status:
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

          <div
            className="anime-card-actions"
            onClick={(event) => event.stopPropagation()}
          >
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
                  onClick={() => void handleWatchlistToggle()}
                  disabled={isUpdatingWatchlist}
                  aria-busy={isUpdatingWatchlist}
                  aria-label={`${isInWatchlist ? "Remove from" : "Add to"} watchlist: ${anime.title.english ?? anime.title.romaji}`}
                >
                  {isAddingRemoving ? (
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
                  onClick={() => {
                    if (isFavorited) {
                      requestFavoriteRemoval();
                    } else {
                      setIsFavorited(true);
                    }
                  }}
                  aria-pressed={isFavorited}
                  aria-label={`${isFavorited ? "Remove" : "Add"} ${anime.title.english ?? anime.title.romaji} ${isFavorited ? "from" : "to"} favorites`}
                  title={
                    isFavorited ? "Remove from favorites" : "Add to favorites"
                  }
                >
                  {isMarkingUnmarkingFavorite ? (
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
              <Link className="sign-in-prompt-button" to="/login">
                Sign in to add
              </Link>
            )}

            {watchlistError && (
              <p className="anime-card-watchlist-message" role="status">
                {watchlistError}
              </p>
            )}
          </div>
        </article>
        {renderConfirmationDialog()}
      </>
    );
  }
}
