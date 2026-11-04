import type { AniListAnime } from "../types/anime";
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
          <img className="anime-entry-poster-image"
            src={anime.coverImage.large}
            alt="Anime Poster"
            onError={() => setEntryPosterFailedToLoadState(true)}
          />
        )}
      </div>
      <div className="anime-entry-data">
        <span>{anime.title.english ?? anime.title.romaji}</span>
        <span>
          {anime.genres?.slice(0, 3).join(", ") || "No genres available"}
        </span>
        <span>{anime.seasonYear || "No year available"}</span>
        <span>{anime.format || "No format available"}</span>
        <span>{anime.status || "No status available"}</span>
        <span>{entry.status || "No watchlist status available"}</span>
        <span>{entry.progress || "No progress available"}</span>
      </div>
    </article>
  );
}
