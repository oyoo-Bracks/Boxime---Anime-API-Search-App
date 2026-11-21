import {
  type AniListAnime,
  BoximeAiringStatusLabel,
  BoximeFormatLabel,
  type WatchlistSortOptions,
} from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { useState } from "react";
import { Trash2 } from "lucide-react";

type AnimeEntryCardProps = {
  anime: AniListAnime;
  entry: WatchlistEntry;
  onSelected: () => void;
  watchlistSortOptions: WatchlistSortOptions;
  operationMode: "normal" | "organize";
};

export function AnimeEntryCard({
  anime,
  entry,
  onSelected,
  watchlistSortOptions,
  operationMode,
}: AnimeEntryCardProps) {
  const [entryPosterFailedToLoadState, setEntryPosterFailedToLoadState] =
    useState(false);

  function dateDisplayFormat(date: string | undefined): string {
    if (!date) {
      return "No date available";
    }

    return new Date(date)
      .toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
      .replace(",", ".");
  }

  return (
    <article className="anime-entry-card" onClick={onSelected}>
      <div className="anime-entry-poster">
        {entryPosterFailedToLoadState || !anime.coverImage.large ? (
          <div className="anime-entry-poster-fallback">No Image Available</div>
        ) : (
          <img
            className="anime-entry-poster-image"
            src={anime.coverImage.large}
            alt="Anime Poster"
            onError={() => setEntryPosterFailedToLoadState(true)}
          />
        )}
      </div>
      <div className="anime-entry-data">
        <span className="anime-entry-title">
          {anime.title.english ?? anime.title.romaji}
        </span>
        <span className="anime-entry-genres">
          {anime.genres?.slice(0, 3).join(", ") || "No genres available"}
        </span>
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
            ? BoximeAiringStatusLabel[anime.status]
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
              ? `Added on: ${dateDisplayFormat(entry.added_at)}`
              : "No date added available"}
          </span>
        )}

        {watchlistSortOptions === "recentlyUpdated" && (
          <span className="entry-crud-date anime-entry-date-updated">
            {entry.updated_at
              ? `Last Update: ${dateDisplayFormat(entry.updated_at)}`
              : "No date added available"}
          </span>
        )}

        {operationMode === "organize" && (
          
          <span className="anime-entry-organize-handle">
            
            <Trash2 size={18} />
          </span>
        )}

 
      </div>
    </article>
  );
}
