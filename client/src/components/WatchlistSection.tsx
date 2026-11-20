import type { AniListAnime, WatchlistSortOptions } from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { AnimeEntryCard } from "./AnimeEntryCard.tsx";
type WatchlistSectionProps = {
  sectionTitle: string;
  sectionClassName: string;
  animeList: AniListAnime[];
  isLoading: boolean;
  entries: WatchlistEntry[];
  onAnimeSelected: (animeId: number) => void;
  error: string | null;
  watchlistSortOptions: WatchlistSortOptions;
};

export function WatchlistSection({
  sectionTitle,
  sectionClassName,
  animeList,
  isLoading,
  entries,
  onAnimeSelected,
  error,
  watchlistSortOptions,
}: WatchlistSectionProps) {
  const sectionHeaderClassName = sectionTitle.toLowerCase();

  console.log("WatchlistSection rendered with animeList:", animeList);
  
  return (
    <section className={`watchlist-list-section ${sectionClassName}`}>
      <h3 tabIndex={0} className={`list-header ${sectionHeaderClassName}`}>
        {sectionTitle}
      </h3>

      {isLoading ? (
        <p>Loading your watchlist...</p>
      ) : error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : animeList.length === 0 ? (
        <p>Empty List</p>
      ) : (
        <ul className="watchlist">
          {animeList.map((anime) => (
            <li tabIndex={0} key={anime.id}>
              <AnimeEntryCard
              watchlistSortOptions={watchlistSortOptions}
                anime={anime}
                entry={entries.find((entry) => entry.anime_id === anime.id)!}
                onSelected={() => onAnimeSelected(anime.id)}
              ></AnimeEntryCard>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
