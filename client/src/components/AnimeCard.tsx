import { useRef, useState } from "react";
import { Link } from "react-router";
import type { AniListAnime } from "../types/anime";
import addToWatchlistIcon from "../assets/add-watchlist.svg";
import removeFromWatchlistIcon from "../assets/remove-watchlist.svg";
import unmarkedFavoriteIcon from "../assets/unmarked-fav-icon.svg";
import markedFavoriteIcon from "../assets/marked-fav-icon.svg";

type AnimeCardProps = {
  anime: AniListAnime;
  isCheckingSession: boolean;
  isReadOnly: boolean;
  isSignedIn: boolean;
  isInWatchlist: boolean;
  onAddToWatchlist: (animeId: number) => Promise<void>;
  onRemoveFromWatchlist: (animeId: number) => Promise<void>;
  onSelect: (anime: AniListAnime, cardElement: HTMLElement) => void;
};

export function AnimeCard({
  anime,
  isCheckingSession,
  isReadOnly,
  isSignedIn,
  isInWatchlist,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  onSelect,
}: AnimeCardProps) {
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [posterFailedToLoadState, setPosterFailedToLoad] = useState(false);
  const [isUpdatingWatchlist, setIsUpdatingWatchlist] = useState(false);
  const [watchlistError, setWatchlistError] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);

  async function handleWatchlistToggle() {
    setIsUpdatingWatchlist(true);
    setWatchlistError("");

    try {
      if (isInWatchlist) {
        await onRemoveFromWatchlist(anime.id);
      } else {
        await onAddToWatchlist(anime.id);
      }
    } catch (error) {
      setWatchlistError(
        error instanceof Error
          ? error.message
          : "Could not update your watchlist.",
      );
    } finally {
      setIsUpdatingWatchlist(false);
    }
  }

  function openAnimeDetails() {
    if (detailsRef.current) {
      onSelect(anime, detailsRef.current);
    }
  }

  return (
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
        <div className="anime-title">
          <h3>{anime.title.english ?? anime.title.romaji}</h3>
        </div>
        <div className="anime-meta">
          <span>{anime.seasonYear ?? "Year unknown"}</span>
          <span>
            {anime.averageScore !== null
              ? `★ ${(anime.averageScore / 10).toFixed(1)}`
              : "No score"}
          </span>
        </div>
        <div className="anime-genres">
          {anime.genres.slice(0, 2).join(" · ")}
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
                  : "add-to-watch-list-button"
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
                  : "add-to-watch-list-button"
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
                    : "add-to-watch-list-button"
                }
                type="button"
                onClick={() => void handleWatchlistToggle()}
                disabled={isUpdatingWatchlist}
                aria-busy={isUpdatingWatchlist}
                aria-label={`${isInWatchlist ? "Remove from" : "Add to"} watchlist: ${anime.title.english ?? anime.title.romaji}`}
              >
                <img
                  src={
                    isInWatchlist ? removeFromWatchlistIcon : addToWatchlistIcon
                  }
                  alt=""
                  aria-hidden="true"
                />
              </button>

              <button
                className={
                  isFavorited
                    ? "unmark-as-favorite-button"
                    : "mark-as-favorite-button"
                }
                type="button"
                onClick={() => setIsFavorited((currentState) => !currentState)}
                aria-pressed={isFavorited}
                aria-label={`${isFavorited ? "Remove" : "Add"} ${anime.title.english ?? anime.title.romaji} ${isFavorited ? "from" : "to"} favorites`}
                title={
                  isFavorited ? "Remove from favorites" : "Add to favorites"
                }
              >
                <img class  
                  src={isFavorited ? markedFavoriteIcon : unmarkedFavoriteIcon}
                  alt=""
                  aria-hidden="true"
                />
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
  );
}
