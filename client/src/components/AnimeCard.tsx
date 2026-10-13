import type { AniListAnime } from "../types/anime";

type AnimeCardProps = {
  anime: AniListAnime;
  onSelect: (anime: AniListAnime, card: HTMLElement) => void;
};

function AnimeCard({ anime, onSelect }: AnimeCardProps) {
  const title = anime.title.english ?? anime.title.romaji;

  return (
    <article
      className="anime-card"
      onClick={(event) => onSelect(anime, event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(anime, event.currentTarget);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${title}`}
    >
      <div className="anime-poster">
        <img
          src={anime.coverImage.large}
          alt={`Cover of ${title}`}
          onError={(event) => {
            event.currentTarget.style.display = "none";
            event.currentTarget.nextElementSibling?.classList.add(
              "poster-fallback-visible",
            );
          }}
        />
        <div className="poster-fallback" aria-hidden="true">
          <span>BOXIME</span>
          <span>No poster available</span>
        </div>
      </div>

      <div className="anime-details">
        <h3>{title}</h3>
        <div className="anime-meta">
          <span>{anime.seasonYear ?? anime.startDate?.year ?? "Unknown"}</span>
          <span>
            {anime.averageScore !== null
              ? `★ ${(anime.averageScore / 10).toFixed(1)}`
              : "No score"}
          </span>
        </div>
        <div className="anime-genres">
          {anime.genres.slice(0, 2).join(String.fromCharCode(183))}
        </div>
      </div>
    </article>
  );
}

export default AnimeCard;
