import {
  type AniListAnime,
  BoximeAiringStatusLabel,
  BoximeFormatLabel,
} from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { useState } from "react";

type AnimeEntryCardProps = {
  anime: AniListAnime;
  entry: WatchlistEntry;
  onSelected: () => void;
};

export function AnimeEntryCard({
  anime,
  entry,
  onSelected,
}: AnimeEntryCardProps) {
  const [entryPosterFailedToLoadState, setEntryPosterFailedToLoadState] =
    useState(false);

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
        <span className={`anime-entry-watchlist-status ${entry.status.toLowerCase()}`}>
          {entry.status || "No watchlist status available"}
        </span>
        <span className="anime-entry-progress">
          {!anime.episodes
            ? "No episodes available"
            : !entry.progress
              ? "Not started"
              : `${entry.progress} / ${anime.episodes}`}
        </span>
      </div>
    </article>
  );
}
