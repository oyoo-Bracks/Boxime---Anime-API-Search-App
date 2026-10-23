import { useRef, useState } from "react";
import { Link } from "react-router";
import type { AniListAnime } from "../types/anime";

type AnimeCardProps = {
  anime: AniListAnime;
  isCheckingSession: boolean;
  isReadOnly: boolean;
  isSignedIn: boolean;
  onAddToWatchlist: (animeId: number) => Promise<void>;
  onSelect: (anime: AniListAnime, cardElement: HTMLElement) => void;
};

export function AnimeCard({
  anime,
  isCheckingSession,
  isReadOnly,
  isSignedIn,
  onAddToWatchlist,
  onSelect,
}: AnimeCardProps) {
  const detailsRef = useRef<HTMLDivElement | null>(null);
  const [posterFailedToLoadState, setPosterFailedToLoad] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [watchlistMessage, setWatchlistMessage] = useState("");

  async function handleAddToWatchlist() {
    setIsAdding(true);
    setWatchlistMessage("");

    try {
      await onAddToWatchlist(anime.id);
      setWatchlistMessage("Added to your watchlist.");
    } catch (error) {
      setWatchlistMessage(
        error instanceof Error
          ? error.message
          : "Could not add anime to your watchlist.",
      );
    } finally {
      setIsAdding(false);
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
        tabIndex={0}
        role="button"
        aria-label={`View details for ${anime.title.english ?? anime.title.romaji}`}
      >
        <h3>{anime.title.english ?? anime.title.romaji}</h3>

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
            className="anime-card-action-button"
            type="button"
            disabled
            title="Watchlist actions are disabled while using sample data."
          >
            Demo only
          </button>
        ) : isCheckingSession ? (
          <button className="anime-card-action-button" type="button" disabled>
            Checking account…
          </button>
        ) : isSignedIn ? (
          <button
            className="anime-card-action-button"
            type="button"
            onClick={() => void handleAddToWatchlist()}
            disabled={isAdding}
          >
            {isAdding ? "Adding…" : "Add to list"}
          </button>
        ) : (
          <Link className="anime-card-action-button" to="/login">
            Sign in to add
          </Link>
        )}

        <button
          className="anime-card-action-button anime-card-action-button--secondary"
          type="button"
          disabled
          title="Favorites are coming soon."
          aria-label={`Favorite ${anime.title.english ?? anime.title.romaji} (coming soon)`}
        >
          ☆ Favorite
        </button>

        {watchlistMessage && (
          <p className="anime-card-watchlist-message" role="status">
            {watchlistMessage}
          </p>
        )}
      </div>
    </article>
  );
}
