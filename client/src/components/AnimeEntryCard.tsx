type AnimeEntryCardProps = {};

export function AnimeEntryCard() {
  return (
    <article>
      <div className="anime-entry-poster">
        <img src="" alt="Anime Poster" />
      </div>
      <div className="anime-entry-data">
        <span>Anime Title</span>
        <span>Anime Genre</span>
        <span>Anime Year</span>
        <span>Anime Format</span>
        <span>Anime Airing Status</span>
        <span>Anime Watchlist Status</span>
        <span>Anime Progress</span>
      </div>
    </article>
  );
}
