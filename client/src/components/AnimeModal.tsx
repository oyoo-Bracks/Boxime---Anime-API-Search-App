import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import {
  BoximeAiringStatusLabel,
  type AniListAnime,
  BoximeFormatLabel,
  type AniListAnimeRelation,
} from "../types/anime";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Link } from "react-router";
import "../styles/animeModal.css";
import type { WatchlistEntry } from "../api/watchlist";
import { X } from "lucide-react";
import { useAnimeActions } from "../hooks/useAnimeActions";
import { useDialog } from "../hooks/useDialog";
import Dialog from "./Dialog";
import { isSupportedAnime } from "../hooks/useRelatedAnime";
import { dateDisplayFormat } from "../utils/dateDisplayFormat";
import { useFavoritesContext } from "../context/favorites/useFavoritesContext";
import { useNotificationContext } from "../context/notification/useNotificationContext";
import { FallBackPosterImage } from "./FallBackPosterImage";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext";
import { LoadingStateImages } from "./LoadingStateImages";

type AnimeModalProps = {
  anime: AniListAnime;
  onClose: () => void;
  modalRef: RefObject<HTMLDivElement | null>;
  onAddToWatchlist: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist: (animeId: number) => Promise<void>;
  isSignedIn?: boolean;
  watchlistEntry?: WatchlistEntry;
  onEditWatchlistEntry: (
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) => Promise<void>;

  updateError: string | null;
  setUpdateError: React.Dispatch<React.SetStateAction<string | null>>;
  onOpenRelatedAnime: (
    animeId: number,
    cardElement: HTMLElement,
  ) => Promise<void>;
  onPrefetchRelatedAnime: (
    relatedAnime: AniListAnimeRelation[],
  ) => Promise<void>;
};

export function AnimeModal({
  anime,
  onClose,
  modalRef,
  onAddToWatchlist,
  isSignedIn,
  watchlistEntry,
  onEditWatchlistEntry,
  updateError,
  setUpdateError,
  onRemoveFromWatchlist,
  onOpenRelatedAnime,
  onPrefetchRelatedAnime,
}: AnimeModalProps) {
  const modalPosterRef = useRef<HTMLImageElement | null>(null);
  const modalMobilePosterRef = useRef<HTMLImageElement | null>(null);
  const mobileCoverImageRef = useRef<HTMLImageElement | null>(null);

  const [modalPosterFailedToLoad, setModalPosterFailedToLoad] = useState(false);

  const [isPosterLoading, setIsPosterLoading] = useState(false);
  const [isMobilePosterLoading, setIsMobilePosterLoading] = useState(false);
  const [isCoverImageLoading, setIsCoverImageLoading] = useState(false);

  const isInWatchlist = !!watchlistEntry;
  const dialog = useDialog();

  const { favorites, handleAddToFavorites, handleRemoveFromFavorites } =
    useFavoritesContext();

  const { showNotification } = useNotificationContext();
  const { isMobile } = useWatchlistContext();

  const {
    isUpdatingWatchlist,
    isUpdatingFavorite,
    watchlistError,
    setWatchlistError,
    handleWatchlistToggle,
    handleFavoriteToggle,
    isFavorited,
    setWatchlistMessage,
    favoriteError,
    setFavoriteError,
  } = useAnimeActions({
    animeId: anime.id,
    isInWatchlist,
    onAddToWatchlist,
    onRemoveFromWatchlist,
    isFavorited: favorites.some((favorite) => favorite.anime_id === anime.id),
    onAddToFavorites: handleAddToFavorites,
    onRemoveFromFavorites: handleRemoveFromFavorites,
  });

  const [selectedProgress, setSelectedProgress] = useState(
    watchlistEntry?.progress ?? 0,
  );

  const [isCoverImageOpen, setIsCoverImageOpen] = useState(false);

  const [isEpisodeListOpen, setIsEpisodeListOpen] = useState(false);

  const [confirmationAction, setConfirmationAction] = useState<
    "remove-watchlist" | "remove-favorite" | null
  >(null);

  const [selectedStatus, setSelectedStatus] = useState<
    WatchlistEntry["status"]
  >(watchlistEntry?.status ?? "PLANNING");

  const hasUnsavedChanges =
    selectedProgress !== (watchlistEntry?.progress ?? 0) ||
    selectedStatus !== (watchlistEntry?.status ?? "PLANNING");

  const [isSaving, setIsSaving] = useState(false);

  const animeSequels =
    anime.relations?.edges
      .filter((edge) => edge.relationType === "SEQUEL")
      .map((edge) => edge.node) ?? [];

  const animePrequels =
    anime.relations?.edges
      .filter((edge) => edge.relationType === "PREQUEL")
      .map((edge) => edge.node) ?? [];

  useEffect(() => {
    const relatedAnime =
      anime.relations?.edges
        .filter(
          (edge) =>
            edge.relationType === "PREQUEL" || edge.relationType === "SEQUEL",
        )
        .map((edge) => edge.node) ?? [];

    void onPrefetchRelatedAnime(relatedAnime);
  }, [anime, onPrefetchRelatedAnime]);

  function handleModalClose() {
    setWatchlistError("");
    setUpdateError?.(null);
    setFavoriteError("");
    onClose();
  }

  function handleEpisodeSelection(episode: number) {
    setSelectedProgress((prev) => (episode <= prev ? episode - 1 : episode));
  }

  async function handleAddToWatchlist() {
    setWatchlistMessage("");

    const success = await handleWatchlistToggle();

    if (success) {
      setWatchlistMessage("Added to your watchlist.");
    }
  }

  async function handleSaveChanges() {
    if (!onEditWatchlistEntry || !hasUnsavedChanges) return;
    setUpdateError(null);
    setWatchlistError("");
    setIsSaving(true);

    try {
      await onEditWatchlistEntry(anime.id, selectedStatus, selectedProgress);
      showNotification("Saved successfully.", "success");
    } catch (error) {
      console.error("Error saving watchlist changes:", error);
      showNotification("Failed to update watchlist entry.", "error");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmation() {
    if (confirmationAction === "remove-watchlist") {
      const success = await handleWatchlistToggle();

      if (success) {
        showNotification("Anime removed from watchlist.", "success");
      }

      if (!success) {
        showNotification("Failed to remove anime from watchlist.", "error");
        return;
      }
    }

    if (confirmationAction === "remove-favorite") {
      const success = await handleFavoriteToggle();
      showNotification("Anime removed from favorites.", "success");

      if (!success) return;
    }

    dialog.close();
    setConfirmationAction(null);
  }

  function requestWatchlistRemoval() {
    setUpdateError(null);
    setWatchlistError("");
    setFavoriteError("");
    setConfirmationAction("remove-watchlist");
    dialog.open();
  }

  function requestFavoriteRemoval() {
    setUpdateError(null);
    setWatchlistError("");
    setFavoriteError("");
    setConfirmationAction("remove-favorite");
    dialog.open();
  }

  const episodeListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isEpisodeListOpen) return;

    function handleClickOutside(event: PointerEvent) {
      if (
        episodeListRef.current &&
        !episodeListRef.current.contains(event.target as Node)
      ) {
        setIsEpisodeListOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleClickOutside);

    return () => {
      document.removeEventListener("pointerdown", handleClickOutside);
    };
  }, [isEpisodeListOpen]);

  useEffect(() => {
    const image = isCoverImageOpen
      ? mobileCoverImageRef.current
      : isMobile
        ? modalMobilePosterRef.current
        : modalPosterRef.current;

    if (!image) return;

    console.log({
      isMobile,
      image,
      complete: image?.complete,
      naturalWidth: image?.naturalWidth,
      isPosterLoading,
    });

    const setLoading = isCoverImageOpen
      ? setIsCoverImageLoading
      : isMobile
        ? setIsMobilePosterLoading
        : setIsPosterLoading;

    if (!image.complete) {
      setLoading(true);
      return;
    }

    setLoading(false);

    if (image.naturalWidth === 0) {
      setModalPosterFailedToLoad(true);
    }
  }, [
    anime.id,
    isCoverImageOpen,
    isMobile,
    anime.coverImage.extraLarge,
    anime.coverImage.large,
    anime.bannerImage,
  ]);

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
          {(watchlistError || favoriteError) && (
            <div className="dialog-error-container">
              <p className="dialog-error-message" role="alert">
                Error:{" "}
                {confirmationAction === "remove-watchlist"
                  ? watchlistError
                  : favoriteError}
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

  return (
    <>
      <div className="anime-modal-overlay" onClick={handleModalClose}>
        <div
          ref={modalRef}
          className={`anime-modal ${isInWatchlist ? "entry-modal" : "non-entry-modal"}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-anime-title"
          onClick={(event) => event.stopPropagation()}
        >
          {isCoverImageOpen ? (
            <>
              <div className="mobile-cover-image-container">
                {modalPosterFailedToLoad ? (
                  <FallBackPosterImage
                    compact={false}
                    textContent="No poster available."
                    className="cover-image-fallback"
                  />
                ) : (
                  <>
                    <img
                      ref={mobileCoverImageRef}
                      className={`mobile-cover-image ${isCoverImageLoading ? "loading" : ""}`}
                      src={
                        anime.coverImage.extraLarge ||
                        anime.coverImage.large ||
                        undefined
                      }
                      alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                      onError={() => setModalPosterFailedToLoad(true)}
                      onLoad={() => setIsCoverImageLoading(false)}
                    />

                    {isCoverImageLoading && (
                      <LoadingStateImages
                        textContent={`${isMobile ? "" : "Loading..."}`}
                        className={`anime-poster-loading-state modal ${isMobile ? "mobile" : ""}`}
                      />
                    )}
                  </>
                )}
              </div>

              <button
                className="mobile-cover-image-close-button"
                onClick={() => setIsCoverImageOpen(false)}
              >
                Close
              </button>
            </>
          ) : (
            <>
              <button
                className="modal-close"
                autoFocus
                type="button"
                onClick={handleModalClose}
                aria-label="Close anime details"
              >
                <X size={16} strokeWidth={5} />
              </button>

              <div
                className={`modal-poster-container ${isMobile ? "mobile" : "desktop"}`}
              >
                {modalPosterFailedToLoad ||
                (!anime.coverImage.extraLarge && !anime.coverImage.large) ? (
                  <FallBackPosterImage
                    compact={false}
                    textContent={`${isMobile ? "No banner available." : "No poster available"}`}
                    className="modal-poster-fallback"
                  />
                ) : (
                  <>
                    <img
                      ref={modalPosterRef}
                      className={`modal-poster-image cover-image ${isPosterLoading ? "loading" : ""}`}
                      src={
                        anime.coverImage.extraLarge
                          ? anime.coverImage.extraLarge
                          : anime.coverImage.large || undefined
                      }
                      alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                      onLoad={() => setIsPosterLoading(false)}
                      onError={() => {
                        setModalPosterFailedToLoad(true);
                        setIsPosterLoading(false);
                      }}
                    />

                    <img
                      ref={modalMobilePosterRef}
                      className={`modal-poster-image-mobile banner ${isMobilePosterLoading ? "loading" : ""}`}
                      src={
                        anime.bannerImage
                          ? anime.bannerImage
                          : anime.coverImage.extraLarge ||
                            anime.coverImage.large ||
                            undefined
                      }
                      alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
                      onLoad={() => setIsMobilePosterLoading(false)}
                      onError={() => {
                        setModalPosterFailedToLoad(true);
                        setIsMobilePosterLoading(false);
                      }}
                    />

                    {(isMobile ? isMobilePosterLoading : isPosterLoading) && (
                      <LoadingStateImages
                        textContent={`${isMobile ? "" : "Loading..."}`}
                        className={`anime-poster-loading-state modal ${isMobile ? "mobile" : ""}`}
                      />
                    )}
                  </>
                )}
              </div>

              <div className="modal-details">
                <h2 id="modal-anime-title">
                  {anime.title.english ?? anime.title.romaji}
                </h2>
                <span className="modal-anime-format">
                  {anime.format
                    ? BoximeFormatLabel[anime.format]
                    : "Format unknown"}
                </span>

                <span className="modal-anime-year">
                  {anime.seasonYear ?? "Year unknown"}
                </span>

                <span className="modal-anime-score">
                  {anime.averageScore !== null
                    ? `★ ${(anime.averageScore / 10).toFixed(1)}`
                    : "No score"}
                </span>
                <span className="modal-anime-airing-status">
                  {anime.status
                    ? BoximeAiringStatusLabel[anime.status]
                    : "Status unknown"}
                </span>
                <span className="modal-anime-episodes">
                  {anime.episodes !== null
                    ? `${anime.episodes} ${anime.episodes > 1 ? "episodes" : "episode"}`
                    : "No episode info"}
                </span>

                <div className="modal-anime-genres">
                  {anime.genres?.join(" · ")}
                </div>
                <div className="modal-anime-description">
                  {anime.description ? (
                    <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                      {anime.description}
                    </ReactMarkdown>
                  ) : (
                    <p>No synopsis available.</p>
                  )}

                  {(animePrequels.length > 0 || animeSequels.length > 0) && (
                    <div className="prequel-sequel-container">
                      {animePrequels.length > 0 && (
                        <div className="prequel-container">
                          <p
                            className={`prequel-label ${animePrequels.length > 1 ? "prequels" : "prequel"}`}
                          >
                            {animePrequels.length > 1
                              ? "Prequels:"
                              : "Prequel:"}
                          </p>
                          <div className="prequel-list-container">
                            {animePrequels.map((prequel) =>
                              isSupportedAnime(prequel) ? (
                                <button
                                  type="button"
                                  className="actual-prequel"
                                  key={prequel.id}
                                  onClick={(event) =>
                                    onOpenRelatedAnime(
                                      prequel.id,
                                      event.currentTarget,
                                    )
                                  }
                                >
                                  <span className="prequel-title">
                                    {prequel.title.english ??
                                      prequel.title.romaji}
                                  </span>

                                  <span className="prequel-format">
                                    {prequel.format
                                      ? BoximeFormatLabel[prequel.format]
                                      : "Format unknown"}
                                  </span>
                                </button>
                              ) : (
                                <div
                                  className="actual-prequel"
                                  key={prequel.id}
                                >
                                  <span className="prequel-title">
                                    {prequel.title.english ??
                                      prequel.title.romaji}
                                  </span>

                                  <span className="prequel-format">
                                    {prequel.format
                                      ? BoximeFormatLabel[prequel.format]
                                      : "Format unknown"}
                                  </span>
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      )}

                      {animeSequels.length > 0 && (
                        <div className="sequel-container">
                          <p
                            className={`sequel-label ${animeSequels.length > 1 ? "sequels" : "sequel"}`}
                          >
                            {animeSequels.length > 1 ? "Sequels:" : "Sequel:"}
                          </p>
                          <div className="sequel-list-container">
                            {animeSequels.map((sequel) =>
                              isSupportedAnime(sequel) ? (
                                <button
                                  type="button"
                                  className="actual-sequel"
                                  key={sequel.id}
                                  onClick={(event) =>
                                    onOpenRelatedAnime(
                                      sequel.id,
                                      event.currentTarget,
                                    )
                                  }
                                >
                                  <span className="sequel-title">
                                    {sequel.title.english ??
                                      sequel.title.romaji}
                                  </span>

                                  <span className="sequel-format">
                                    {sequel.format
                                      ? BoximeFormatLabel[sequel.format]
                                      : "Format unknown"}
                                  </span>
                                </button>
                              ) : (
                                <div className="actual-sequel" key={sequel.id}>
                                  <span className="sequel-title">
                                    {sequel.title.english ??
                                      sequel.title.romaji}
                                  </span>

                                  <span className="sequel-format">
                                    {sequel.format
                                      ? BoximeFormatLabel[sequel.format]
                                      : "Format unknown"}
                                  </span>
                                </div>
                              ),
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setIsCoverImageOpen(true)}
                  className="view-cover-image-button-mobile"
                  aria-label="View cover image"
                >
                  View cover
                </button>
              </div>

              {!isInWatchlist &&
                (isSignedIn ? (
                  <div className="non-entry-modal-error-and-actions-container">
                    {(watchlistError || favoriteError) && (
                      <div className="non-entry-modal-error-container">
                        <p className="entry-card-error-message" role="alert">
                          Error: {watchlistError || favoriteError}
                        </p>
                      </div>
                    )}

                    <div className="non-entry-modal-actions-container">
                      <button
                        className="watchlist-add-button"
                        type="button"
                        onClick={handleAddToWatchlist}
                        disabled={isUpdatingWatchlist}
                      >
                        {isUpdatingWatchlist ? "Adding..." : "Add to watchlist"}
                      </button>

                      <button
                        className="watchlist-mark-as-favorite-button"
                        type="button"
                        onClick={() => {
                          if (isFavorited) {
                            requestFavoriteRemoval();
                          } else {
                            handleFavoriteToggle();
                          }
                        }}
                        disabled={isUpdatingFavorite}
                      >
                        {isUpdatingFavorite
                          ? "Updating..."
                          : isFavorited
                            ? "★ Favorited"
                            : "☆ Mark as favorite"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="modal-sign-in-prompt">
                    <Link to="/login">Sign in</Link> to add this anime to your
                    watchlist.
                  </p>
                ))}

              {isInWatchlist && (
                <>
                  <div className="modal-watchlist-actions">
                    <div className="status-select-save-fav-button-container">
                      <div className="status-select-container">
                        <label
                          htmlFor="select-status-label"
                          className="watchlist-modal-status"
                        >
                          Status
                        </label>
                        <select
                          className={`select-status ${selectedStatus.toLowerCase()}`}
                          id="select-status"
                          value={selectedStatus}
                          onChange={(event) =>
                            setSelectedStatus(
                              event.target.value as WatchlistEntry["status"],
                            )
                          }
                        >
                          <option className={``} value="PLANNING">
                            Planning
                          </option>
                          <option
                            className={`${watchlistEntry?.status?.toLowerCase() === "watching" ? "current" : ""}`}
                            value="WATCHING"
                          >
                            Watching
                          </option>
                          <option
                            className={`${watchlistEntry?.status?.toLowerCase() === "completed" ? "current" : ""}`}
                            value="COMPLETED"
                          >
                            Completed
                          </option>
                          <option
                            className={`${watchlistEntry?.status?.toLowerCase() === "paused" ? "current" : ""}`}
                            value="PAUSED"
                          >
                            Paused
                          </option>
                          <option
                            className={`${watchlistEntry?.status?.toLowerCase() === "dropped" ? "current" : ""}`}
                            value="DROPPED"
                          >
                            Dropped
                          </option>
                        </select>
                      </div>
                      <button
                        className="watchlist-save-button"
                        type="button"
                        onClick={handleSaveChanges}
                        disabled={!hasUnsavedChanges || isSaving}
                      >
                        {isSaving ? "Saving..." : "Save changes"}
                      </button>

                      <div className="entry-modal-fav-mark-button-container">
                        {" "}
                        <button
                          className="watchlist-mark-as-favorite-button"
                          type="button"
                          disabled={isUpdatingFavorite}
                          onClick={() => {
                            if (isFavorited) {
                              requestFavoriteRemoval();
                            } else {
                              handleFavoriteToggle();
                            }
                          }}
                        >
                          {isUpdatingFavorite
                            ? "Updating..."
                            : isFavorited
                              ? "★ Favorited"
                              : "☆ Mark as favorite"}
                        </button>
                      </div>
                    </div>

                    <fieldset className="watchlist-modal-progress">
                      <legend>
                        Episodes watched ({selectedProgress}
                        {anime.episodes !== null ? ` / ${anime.episodes}` : ""})
                      </legend>

                      {anime.episodes === null ? (
                        <p>Episode count unavailable.</p>
                      ) : (
                        <div className="watchlist-episode-list">
                          {Array.from(
                            { length: anime.episodes },
                            (_, index) => index + 1,
                          ).map((episode) => {
                            const isSaved = episode <= watchlistEntry!.progress;
                            const isSelected = episode <= selectedProgress;
                            const isNewSelection = isSelected && !isSaved;
                            const isNextEpisode =
                              episode === selectedProgress + 1;

                            return (
                              <label
                                className={`episode-label ${
                                  isSaved ? "watched" : ""
                                } ${isNewSelection || isSelected ? "selected" : ""}`}
                                key={episode}
                              >
                                <input
                                  className={`episode-checkbox ${
                                    isSaved ? "watched" : ""
                                  } ${isNewSelection || isSelected ? "selected" : ""}`}
                                  type="checkbox"
                                  checked={isSelected}
                                  disabled={!isSelected && !isNextEpisode}
                                  onChange={() =>
                                    handleEpisodeSelection(episode)
                                  }
                                />
                                Episode {episode}
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </fieldset>

                    <div
                      ref={episodeListRef}
                      className="mobile-episode-selection-container"
                    >
                      <div className="episode-list-overlay">
                        <p>
                          {" "}
                          Watched ({selectedProgress}
                          {anime.episodes !== null
                            ? ` / ${anime.episodes}`
                            : ""}
                          )
                        </p>
                      </div>
                      <button
                        onClick={() => setIsEpisodeListOpen((prev) => !prev)}
                        className="episode-button-mobile"
                      >
                        Episode List
                      </button>
                      {isEpisodeListOpen && (
                        <div className="watchlist-modal-progress-mobile">
                          <legend>
                            Episodes watched ({selectedProgress}
                            {anime.episodes !== null
                              ? ` / ${anime.episodes}`
                              : ""}
                            )
                          </legend>

                          {anime.episodes === null ? (
                            <p>Episode count unavailable.</p>
                          ) : (
                            <div className="watchlist-episode-list">
                              {Array.from(
                                { length: anime.episodes },
                                (_, index) => index + 1,
                              ).map((episode) => {
                                const isSaved =
                                  episode <= watchlistEntry!.progress;
                                const isSelected = episode <= selectedProgress;
                                const isNewSelection = isSelected && !isSaved;
                                const isNextEpisode =
                                  episode === selectedProgress + 1;

                                return (
                                  <label
                                    className={`episode-label ${
                                      isSaved ? "watched" : ""
                                    } ${isNewSelection || isSelected ? "selected" : ""}`}
                                    key={episode}
                                  >
                                    <input
                                      className={`episode-checkbox ${
                                        isSaved ? "watched" : ""
                                      } ${isNewSelection || isSelected ? "selected" : ""}`}
                                      type="checkbox"
                                      checked={isSelected}
                                      disabled={!isSelected && !isNextEpisode}
                                      onChange={() =>
                                        handleEpisodeSelection(episode)
                                      }
                                    />
                                    Episode {episode}
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="modal-action-buttons-container">
                      <button
                        type="button"
                        className="modal-remove-from-watchlist-button"
                        disabled={isUpdatingWatchlist}
                        onClick={requestWatchlistRemoval}
                      >
                        {isUpdatingWatchlist
                          ? "Removing..."
                          : "Remove from watchlist"}
                      </button>

                      <button
                        className="watchlist-save-button mobile"
                        type="button"
                        onClick={handleSaveChanges}
                        disabled={!hasUnsavedChanges || isSaving}
                      >
                        {isSaving ? "Saving..." : "Save changes"}
                      </button>

                      <div className="modal-error-and-dates-container">
                        <div className="modal-error-container">
                          {" "}
                          {(updateError || favoriteError) && (
                            <p className="error" role="alert">
                              Error: {updateError || favoriteError}
                            </p>
                          )}
                        </div>

                        <div className="entry-dates-container">
                          <p>
                            Added: {dateDisplayFormat(watchlistEntry?.added_at)}
                          </p>
                          <p>
                            Updated:{" "}
                            {dateDisplayFormat(watchlistEntry?.updated_at)}
                          </p>
                        </div>
                      </div>

                      <div className="modal-error-container-mobile">
                        {" "}
                        {(updateError || favoriteError) && (
                          <p className="error" role="alert">
                            Error: {updateError || favoriteError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {renderConfirmationDialog()}
    </>
  );
}
