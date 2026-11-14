import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import type { AniListAnime } from "../types/anime";
import { useState, type RefObject } from "react";
import { Link } from "react-router";
import "../styles/animeModal.css";
import type { WatchlistEntry } from "../api/watchlist";

type AnimeModalProps = {
  anime: AniListAnime;
  onClose: () => void;
  modalRef: RefObject<HTMLDivElement | null>;
  onAddToWatchlist?: (animeId: number) => Promise<void>;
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
}: AnimeModalProps) {
  const [modalPosterFailedToLoad, setModalPosterFailedToLoad] =
    useState<boolean>(false);

  const [isAdding, setIsAdding] = useState(false);
  const [watchlistMessage, setWatchlistMessage] = useState("");
  const isInWatchlist = !!watchlistEntry;

  const [selectedEpisode, setSelectedEpisode] = useState<number[]>([]);
  const [submittedEpisodes, setSubmittedEpisodes] = useState<number[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [submittedStatus, setSubmittedStatus] = useState<string | null>(null);


  function handleEpisodeSelection(newEpisode: number) {
    const newEpisodeSelection = selectedEpisode.includes(newEpisode)
      ? selectedEpisode.filter((episode) => episode !== newEpisode)
      : [...selectedEpisode, newEpisode];

    setSelectedEpisode(newEpisodeSelection);
  }

  function handleStatusChange(status: string) {
    setSelectedStatus(status);
    console.log("Selected status:", selectedStatus);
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

  return (
    <div className="anime-modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        className="anime-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          autoFocus
          type="button"
          onClick={onClose}
          aria-label="Close anime details"
        >
          &times;
        </button>

        <div className="anime-modal-poster">
          {modalPosterFailedToLoad ||
          (!anime.coverImage.extraLarge && !anime.coverImage.large) ? (
            <div className="modal-poster-fallback" aria-hidden="true">
              <span>BOXIME</span>
              <span>No poster available</span>
            </div>
          ) : (
            <img
              className="modal-poster"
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
          {isInWatchlist ? (
            <>
              {updateError && (
                <p className="error" role="alert">
                  {updateError}
                </p>
              )}

              <label className="watchlist-modal-status">
                Status
                <select
                  value={watchlistEntry!.status}
                  onChange={(event) => {
                    handleStatusChange(event.target.value);
                    void onEditWatchlistEntry?.(
                      anime.id,
                      event.target.value as WatchlistEntry["status"],
                      watchlistEntry!.progress,
                    );
                  }}
                >
                  <option value="PLANNING">Planning</option>
                  <option value="WATCHING">Watching</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PAUSED">On Hold</option>
                  <option value="DROPPED">Dropped</option>
                </select>
              </label>

              <fieldset className="watchlist-modal-progress">
                <legend>
                  Episodes watched ({watchlistEntry!.progress}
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
                      const isWatched = episode <= watchlistEntry!.progress;
                      const isNextEpisode =
                        episode === watchlistEntry!.progress + 1;

                      return (
                        <label
                          className={`episode-label ${isWatched ? "watched" : ""}`}
                          key={episode}
                        >
                          <input
                            className={`episode-checkbox ${isWatched ? "watched" : ""}`}
                            type="checkbox"
                            checked={isWatched}
                            disabled={!isWatched && !isNextEpisode}
                            onChange={(event) => {
                              handleEpisodeSelection(episode);
                              const newProgress = event.target.checked
                                ? episode
                                : episode - 1;

                              void onEditWatchlistEntry?.(
                                anime.id,
                                watchlistEntry!.status,
                                newProgress,
                              );
                            }}
                          />
                          Episode {episode}
                        </label>
                      );
                    })}
                  </div>
                )}
              </fieldset>
            </>
          ) : isSignedIn ? (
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
          )}

          {watchlistMessage && <p role="status">{watchlistMessage}</p>}

          <h2 id="modal-title">{anime.title.english ?? anime.title.romaji}</h2>

          <p>
            {anime.seasonYear ?? "Year unknown"}
            {" · "}
            {anime.averageScore !== null
              ? `★ ${(anime.averageScore / 10).toFixed(1)}`
              : "No score"}
          </p>

          <div className="anime-genres">{anime.genres?.join(" · ")}</div>

          <div className="modal-description">
            {anime.description ? (
              <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                {anime.description}
              </ReactMarkdown>
            ) : (
              <p>No synopsis available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
