import type { AniListAnime } from "../types/anime";
import { useState } from "react";

type AnimeCardProps = {
  anime: AniListAnime;
  onSelect: (anime: AniListAnime, cardElement: HTMLElement) => void;
};

export function AnimeCard({ anime, onSelect }: AnimeCardProps) {
  const [posterFailedToLoadState, setPosterFailedToLoad] = useState(false);
  return (
    <article
      className="anime-card"
      key={anime.id}
      onClick={(event) => {
        onSelect(anime, event.currentTarget);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(anime, event.currentTarget);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${anime.title.english ?? anime.title.romaji}`}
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

      <div className="anime-details">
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
    </article>
  );
}
