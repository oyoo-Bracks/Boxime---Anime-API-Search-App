import type { AniListAnime, WatchlistSortOptions } from "../types/anime";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { AnimeEntryCard } from "./AnimeEntryCard.tsx";
import { getStatusLayoutClassName } from "../utils/getStatusLayoutClassName.ts";
import type { WatchlistDisplayStatus } from "../hooks/useWatchlistController.ts";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";

type WatchlistSectionProps = {
  operationMode: "normal" | "organize";
  sectionTitle: string;
  sectionClassName: string;
  animeList: AniListAnime[];
  isLoading: boolean;
  entries: WatchlistEntry[];
  onAnimeSelected: (animeId: number) => void;
  error: string | null;
  watchlistSortOptions: WatchlistSortOptions;
  displayedStatus: WatchlistDisplayStatus[];
  onDelete: (animeId: number) => Promise<void>;
  skipWatchlistDeleteConfirmation: boolean;
  setSkipWatchlistDeleteConfirmation: (value: boolean) => void;
  skipFavoriteRemovalConfirmation: boolean;
  setSkipFavoriteRemovalConfirmation: (value: boolean) => void;
  status: WatchlistDisplayStatus;
  onSectionHeaderClick: (
    status: Exclude<WatchlistDisplayStatus, "all">,
  ) => void;
  mobileSectionTitle?: string;
};

export function WatchlistSection({
  sectionTitle,
  operationMode,
  sectionClassName,
  animeList,
  isLoading,
  entries,
  onAnimeSelected,
  error,
  watchlistSortOptions,
  displayedStatus,
  onDelete,
  skipWatchlistDeleteConfirmation,
  setSkipWatchlistDeleteConfirmation,
  skipFavoriteRemovalConfirmation,
  setSkipFavoriteRemovalConfirmation,
  status,
  onSectionHeaderClick,
  mobileSectionTitle,
}: WatchlistSectionProps) {
  const sectionHeaderClassName = sectionTitle.toLowerCase();

  console.log("WatchlistSection rendered with animeList:", animeList);

  const { search, entryCardViewMode } = useWatchlistContext();



  const hasSubmittedFilters =
    search.submittedQuery.trim() !== "" ||
    search.formatOptions.length > 0 ||
    search.genreOptions.length > 0;

  const hasNoSearchResults = animeList.length === 0;

  const entryCountClass =
  animeList.length >= 5
    ? "five-or-more-entries"
    : `${["zero", "one", "two", "three", "four"][animeList.length]}-entries`;

  return (
    <section className={`watchlist-list-section ${sectionClassName}`}>
      <h3 className={`list-header ${sectionHeaderClassName} ${mobileSectionTitle ? mobileSectionTitle.toLowerCase() : ""} `}>
        {status === "all" ? (
          (mobileSectionTitle ?? "All")
        ) : (
          <button
            className="section-header-button"
            type="button"
            onClick={() => onSectionHeaderClick(status)}
          >
            {sectionTitle}
          </button>
        )}
      </h3>

      {isLoading ? (
        <p>Loading your watchlist...</p>
      ) : error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : (
        <ul
          className={`watchlist ${getStatusLayoutClassName(displayedStatus)} ${
            status === "all" ? "all-statuses" : ""
          } ${entryCardViewMode} ${entryCountClass}`}
        >
          {hasNoSearchResults ? (
            <li className="empty-list-state" tabIndex={0}>
              {hasSubmittedFilters
                ? "No anime found in this section."
                : "Empty List."}
            </li>
          ) : (
            animeList.map((anime) => (
              <li tabIndex={0} key={anime.id}>
                <AnimeEntryCard
                  operationMode={operationMode}
                  watchlistSortOptions={watchlistSortOptions}
                  anime={anime}
                  entry={entries.find((entry) => entry.anime_id === anime.id)!}
                  onSelected={() => onAnimeSelected(anime.id)}
                  onDelete={() => onDelete(anime.id)}
                  skipWatchlistDeleteConfirmation={
                    skipWatchlistDeleteConfirmation
                  }
                  setSkipWatchlistDeleteConfirmation={
                    setSkipWatchlistDeleteConfirmation
                  }
                  skipFavoriteRemovalConfirmation={
                    skipFavoriteRemovalConfirmation
                  }
                  setSkipFavoriteRemovalConfirmation={
                    setSkipFavoriteRemovalConfirmation
                  }
                />
              </li>
            ))
          )}
        </ul>
      )}
    </section>
  );
}
