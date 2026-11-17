import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import {
  BoximeAiringStatusLabel,
  type AniListAnime,
  BoximeFormatLabel,
} from "../types/anime";
import { useState, type RefObject } from "react";
import { Link } from "react-router";
import "../styles/animeModal.css";
import type { WatchlistEntry } from "../api/watchlist";
import { X } from "lucide-react";

type AnimeModalProps = {
  anime: AniListAnime;
  onClose: () => void;
  modalRef: RefObject<HTMLDivElement | null>;
  onAddToWatchlist?: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist?: (animeId: number) => Promise<void>;
  isSignedIn?: boolean;
  watchlistEntry?: WatchlistEntry;
  onEditWatchlistEntry?: (
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) => Promise<void>;

  updateError?: string | null;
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
  onRemoveFromWatchlist,
}: AnimeModalProps) {
  const [modalPosterFailedToLoad, setModalPosterFailedToLoad] =
    useState<boolean>(false);

  const [isAdding, setIsAdding] = useState(false);
  const [watchlistMessage, setWatchlistMessage] = useState("");
  const isInWatchlist = !!watchlistEntry;
  const [selectedProgress, setSelectedProgress] = useState(
    watchlistEntry?.progress ?? 0,
  );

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

  function handleEpisodeSelection(episode: number) {
    setSelectedProgress((prev) => (episode <= prev ? episode - 1 : episode));
  }

  async function handleRemoveFromWatchlist() {
    if (!onRemoveFromWatchlist) {
      return;
    }

    setWatchlistMessage("Removing from your watchlist...");

    try {
      await onRemoveFromWatchlist(anime.id);
    } catch (error) {
      setWatchlistMessage(
        error instanceof Error ? error.message : "Could not remove this anime.",
      );
    } finally {
      setWatchlistMessage("");
    }
  }

  async function handleAddToWatchlist() {
    if (!onAddToWatchlist) {
      return;
    }

    setIsAdding(true);
    setWatchlistMessage("");

    try {
      await onAddToWatchlist(anime.id);
      setWatchlistMessage("Added to your watchlist.");
    } catch (error) {
      setWatchlistMessage(
        error instanceof Error ? error.message : "Could not add this anime.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  async function handleSaveChanges() {
    if (!onEditWatchlistEntry || !hasUnsavedChanges) return;

    setIsSaving(true);

    try {
      await onEditWatchlistEntry(anime.id, selectedStatus, selectedProgress);
    } catch (error) {
      console.error("Error saving watchlist changes:", error);
    } finally {
      setIsSaving(false);
    }
  }


  return (
    <div className="anime-modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        className={`anime-modal ${isInWatchlist ? "entry-modal" : "non-entry-modal"}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-anime-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          autoFocus
          type="button"
          onClick={onClose}
          aria-label="Close anime details"
        >
          <X size={16} strokeWidth={5} />
        </button>

        <div className="modal-poster-container">
          {modalPosterFailedToLoad ||
          (!anime.coverImage.extraLarge && !anime.coverImage.large) ? (
            <div className="modal-poster-fallback" aria-hidden="true">
              <span>BOXIME</span>
              <span>No poster available</span>
            </div>
          ) : (
            <img
              className="modal-poster-image"
              src={
                anime.coverImage.extraLarge
                  ? anime.coverImage.extraLarge
                  : anime.coverImage.large || undefined
              }
              alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
              onLoad={(event) => {
                console.log("Loaded image URL:", event.currentTarget.src);
                console.log("Image dimensions:", {
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                });
                console.log("large: ", anime.coverImage.large);
                console.log("extraLarge: ", anime.coverImage.extraLarge);
              }}
              onError={() => {
                setModalPosterFailedToLoad(true);
              }}
            />
          )}
        </div>

        <div className="modal-details">
          <h2 id="modal-anime-title">
            {anime.title.english ?? anime.title.romaji}
          </h2>
          <span className="modal-anime-format">
            {anime.format ? BoximeFormatLabel[anime.format] : "Format unknown"}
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

          <div className="modal-anime-genres">{anime.genres?.join(" · ")}</div>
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
                    <p>{animePrequels.length > 1 ? "Prequels:" : "Prequel:"}</p>
                    <div className="prequel-list-container">
                      {animePrequels.map((prequel) => (
                        <p className="actual-prequel" key={prequel.id}>
                          {prequel.title.english ?? prequel.title.romaji}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {animeSequels.length > 0 && (
                  <div className="sequel-container">
                    <p>{animeSequels.length > 1 ? "Sequels:" : "Sequel:"} </p>
                    <div className="sequel-list-container">
                      {animeSequels.map((sequel) => (
                        <p className="actual-sequel" key={sequel.id}>
                          {sequel.title.english ?? sequel.title.romaji}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {watchlistMessage && !isInWatchlist && (
            <p role="status">{watchlistMessage}</p>
          )}
        </div>

        {!isInWatchlist &&
          (isSignedIn ? (
            <button
              className="watchlist-add-button"
              type="button"
              onClick={handleAddToWatchlist}
              disabled={isAdding}
            >
              {isAdding ? "Adding..." : "Add to watchlist"}
            </button>
          ) : (
            <p>
              <Link to="/login">Sign in</Link> to add this anime to your
              watchlist.
            </p>
          ))}

        {isInWatchlist && (
          <>
            <div className="modal-watchlist-actions">
              {updateError && (
                <p className="error" role="alert">
                  {updateError}
                </p>
              )}

              <div className="status-select-and-save-button-container">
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
                    <option className="current" value="PLANNING">
                      Planning
                    </option>
                    <option value="WATCHING">Watching</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="PAUSED">Paused</option>
                    <option value="DROPPED">Dropped</option>
                  </select>
                </div>
                <button
                  className="watchlist-save-button"
                  type="button"
                  onClick={handleSaveChanges}
                  disabled={!hasUnsavedChanges}
                >
                  {isSaving ? "Saving..." : "Save changes"}
                </button>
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
                      const isNextEpisode = episode === selectedProgress + 1;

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
                            onChange={() => handleEpisodeSelection(episode)}
                          />
                          Episode {episode}
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>
              <div className="modal-action-buttons-container">
                <button
                  className="modal-remove-from-watchlist-button"
                  onClick={handleRemoveFromWatchlist}
                >
                  Remove from watchlist
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
