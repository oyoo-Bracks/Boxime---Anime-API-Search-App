import type { AniListAnime } from "../../types/anime";
import { BoximeAiringStatusLabel, BoximeFormatLabel } from "../../types/anime";
import type { WatchlistEntry } from "../../api/watchlist";

import "../../styles/addNotesSearchCard.css";

type AddNotesSearchCardProps = {
  anime: AniListAnime;
  onInspect: (cardElement: HTMLElement) => void;
  onAttach: () => void;
  isInWatchlist: boolean;
  watchlistEntry: WatchlistEntry | null;
};

export function AddNotesSearchCard({
  anime,
  onInspect,
  onAttach,
  isInWatchlist,
  watchlistEntry,
}: AddNotesSearchCardProps) {
  return (
    <article className="add-notes-search-card">
      <div className="add-notes-search-card-poster">
        {anime.coverImage.large ? (
          <img
            src={anime.coverImage.extraLarge ?? anime.coverImage.large}
            alt={`Cover of ${anime.title.english ?? anime.title.romaji}`}
          />
        ) : (
          <div className="add-notes-search-card-poster-fallback">
            No poster available
          </div>
        )}
      </div>

      <div className="add-notes-search-card-details">
        <div className="add-notes-anime-details">
          <h3 className="add-notes-search-card-title">
            {anime.title.english ?? anime.title.romaji}
          </h3>

          <div className="add-notes-search-card-info">
            <span className="add-notes-search-card-rating">
              {anime.averageScore !== null
                ? `★ ${(anime.averageScore / 10).toFixed(1)}`
                : "No score"}
            </span>

            <span className="add-notes-search-card-format">
              {anime.format ? BoximeFormatLabel[anime.format] : "No Source"}
            </span>

            <span className="add-notes-search-card-year">
              {anime.seasonYear ?? "Year unknown"}
            </span>

            <span className="add-notes-search-card-genres">
              {anime.genres?.slice(0, 3).join(" · ")}
            </span>

            <div className="add-notes-search-card-status-container">
              <span className="add-notes-search-card-airing-status">
                {anime.status
                  ? `Status: ${BoximeAiringStatusLabel[anime.status]}`
                  : "Status unknown"}
              </span>

              <span
                className={
                  isInWatchlist
                    ? `add-notes-search-card-watchlist-status ${watchlistEntry?.status.toLowerCase()}`
                    : "add-notes-search-card-watchlist-status not-on-list"
                }
              >
                {isInWatchlist ? watchlistEntry?.status : "Not on list"}
              </span>
            </div>
          </div>
        </div>

        <div className="add-notes-search-card-actions">
          <button type="button" onClick={onAttach}>
            Attach
          </button>

          <button
            type="button"
            onClick={(event) => onInspect(event.currentTarget)}
          >
            View 
          </button>
        </div>
      </div>
    </article>
  );
}
