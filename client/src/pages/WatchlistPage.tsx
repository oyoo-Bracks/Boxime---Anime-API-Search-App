import type { User } from "../api/auth.ts";
import { AnimeModal } from "../components/AnimeModal.tsx";
import type { WatchlistEntry } from "../api/watchlist.ts";
import type { AniListAnime } from "../types/anime.ts";
import "../styles/watchListPage.css";
import { BoximeHeader } from "../components/BoximeHeader.tsx";
import "../styles/animeEntryCard.css";
import { WatchlistSection } from "../components/WatchlistSection.tsx";
import { WatchlistController } from "../components/WatchlistController.tsx";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";
import { AnimeCard } from "../components/AnimeCard.tsx";
import { useAnimeModal } from "../hooks/useAnimeModal.ts";

type WatchlistPageProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
  onLogout?: () => Promise<void>;
};

export function WatchlistPage({
  currentUser,
  isCheckingSession,
  onLogout,
}: WatchlistPageProps) {
  const {
    entries,
    animeWatchlist,
    isLoading,
    error,
    updateError,
    editWatchlistEntry: editWatchlistEntryFromContext,
    watchingAnime,
    completedAnime,
    planningAnime,
    pausedAnime,
    droppedAnime,
    searchMode,
    setSearchMode,
    operationMode,
    setOperationMode,
    displayedStatus,
    handleDisplayedStatusChange,
    genres,
    catalogViewMode,
    entryCardViewMode,
    setEntryCardViewMode,
    animeData,
    search,
    animeSearch,
    animeToDisplay,
    addToWatchlist,
    removeFromWatchlist,
    setWatchlistSortOption,
    watchlistSortOption,
  } = useWatchlistContext();

  const { viewMode, setViewMode } = catalogViewMode;

  const { selectedAnime, modalRef, openAnimeModal, closeAnimeModal } =
    useAnimeModal();

  async function handleEditWatchlistEntry(
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) {
    try {
      await editWatchlistEntryFromContext(animeId, status, progress);
    } catch (error) {
      // The context hook already stores the error in updateError.
      console.error("Error editing watchlist entry:", error);
    }
  }

  function handleAnimeSelected(animeId: number) {
    const anime = animeWatchlist.find((item) => item.id === animeId);

    if (!anime) {
      return;
    }

    openAnimeModal(anime, document.activeElement as HTMLElement);
  }

  function handleAnimeSelect(anime: AniListAnime, cardElement: HTMLElement) {
    openAnimeModal(anime, cardElement);
  }

  async function handleAddToWatchlist(animeId: number) {
    const anime = animeData.anime.find((item) => item.id === animeId);

    if (!anime) {
      throw new Error("Could not find the selected anime.");
    }

    await addToWatchlist(anime);
  }

  async function handleRemoveFromWatchlist(animeId: number) {
    await removeFromWatchlist(animeId);
  }

  const selectedEntry = selectedAnime
    ? entries.find((entry) => entry.anime_id === selectedAnime.id)
    : undefined;

  console.log("Selected entry in WatchlistPage:", selectedEntry);
  console.log("Available genres in WatchlistPage:", animeData.genres);
  console.log("anime to display in WatchlistPage:", animeToDisplay);
  console.log("Watchlist catalog debug:", {
    anime: animeData.anime.length,
    formats: search.formatOptions,
    genres: search.genreOptions,
    sortOption: search.sortOption,
    animeToDisplay: animeToDisplay.length,
  });

  return (
    <main className="watchlist-page">
      <BoximeHeader
        currentUser={currentUser}
        isCheckingSession={isCheckingSession}
        onLogout={onLogout}
      />

      <WatchlistController
        searchMode={searchMode}
        submittedFormatOptions={search.submittedFormatOptions}
        submittedGenreOptions={search.submittedGenreOptions}
        availableGenres={genres}
        setSearchMode={setSearchMode}
        query={search.query}
        onFormSubmit={animeSearch.handleSearchSubmit}
        onFormClear={search.handleFormClear}
        onQueryChange={search.handleQueryChange}
        isLoading={animeData.isLoading}
        sortOption={search.sortOption}
        onSortChange={search.handleSortChange}
        formatOptions={search.formatOptions}
        genreOptions={search.genreOptions}
        onFormatChange={search.handleFormatOptionsChange}
        onGenreChange={search.handleGenreOptionsChange}
        onFormatClear={search.handleFormatClear}
        onGenreClear={search.handleGenreClear}
        onFilterSubmit={animeSearch.handleFilterSubmit}
        animeCardViewMode={viewMode}
        setAnimeCardViewMode={setViewMode}
        operationMode={operationMode}
        setOperationMode={setOperationMode}
        displayedStatus={displayedStatus}
        handleDisplayedStatusChange={handleDisplayedStatusChange}
        entryCardViewMode={entryCardViewMode}
        setEntryCardViewMode={setEntryCardViewMode}
        animeToDisplay={animeToDisplay}
        watchlistSortOption={watchlistSortOption}
        onWatchlistSortChange={setWatchlistSortOption}
      />

      {searchMode === "watchlist" ? (
        <div className="watchlist-main-content">
          {isCheckingSession ? (
            <p>Checking your account...</p>
          ) : !currentUser ? (
            <p>You need to be logged in to view your watchlist.</p>
          ) : (
            <>
              <WatchlistSection
                sectionTitle="Watching"
                sectionClassName="watching-section"
                animeList={watchingAnime}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
              />

              <WatchlistSection
                sectionTitle="Planning"
                sectionClassName="planning-section"
                animeList={planningAnime}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
              />

              <WatchlistSection
                sectionTitle="Completed"
                sectionClassName="completed-section"
                animeList={completedAnime}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
              />

              <WatchlistSection
                sectionTitle="Paused"
                sectionClassName="paused-section"
                animeList={pausedAnime}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
              />

              <WatchlistSection
                sectionTitle="Dropped"
                sectionClassName="dropped-section"
                animeList={droppedAnime}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
              />
            </>
          )}
        </div>
      ) : (
        <div className="watchlist-catalog-content">
          <div
            className={`watchlist-anime-grid ${viewMode === "list" ? "list-view" : "grid-view"}`}
          >
            {animeToDisplay.map((item) => (
              <AnimeCard
                viewMode={viewMode}
                key={item.id}
                anime={item}
                isCheckingSession={isCheckingSession}
                isReadOnly={false}
                isSignedIn={currentUser !== null}
                isInWatchlist={entries.some(
                  (entry) => entry.anime_id === item.id,
                )}
                watchlistEntry={
                  entries.find((entry) => entry.anime_id === item.id) ?? null
                }
                onAddToWatchlist={handleAddToWatchlist}
                onRemoveFromWatchlist={handleRemoveFromWatchlist}
                onSelect={handleAnimeSelect}
              />
            ))}
          </div>
          {animeData.hasNextPage && (
            <button
              type="button"
              className="load-more-button"
              onClick={() =>
                animeData.loadMoreAnime({
                  searchTerm: search.submittedQuery,
                  requestSort: search.sortOption,
                  genres: search.submittedGenreOptions,
                  formats: search.submittedFormatOptions,
                })
              }
              disabled={animeData.isLoading}
            >
              {animeData.isLoading ? "Loading..." : "Load more anime"}
            </button>
          )}
        </div>
      )}

      {selectedAnime && (
        <AnimeModal
          anime={selectedAnime}
          onClose={closeAnimeModal}
          modalRef={modalRef}
          onAddToWatchlist={handleAddToWatchlist}
          isSignedIn={currentUser !== null}
          actions={
            selectedEntry ? (
              <>
                {updateError && (
                  <p className="error" role="alert">
                    {updateError}
                  </p>
                )}

                <label className="watchlist-modal-status">
                  Status
                  <select
                    value={selectedEntry.status}
                    onChange={(event) =>
                      void handleEditWatchlistEntry(
                        selectedEntry.anime_id,
                        event.target.value as WatchlistEntry["status"],
                        selectedEntry.progress,
                      )
                    }
                  >
                    <option value="PLANNING">Planning</option>
                    <option value="WATCHING">Watching</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="PAUSED">On Hold</option>
                    <option value="DROPPED">Dropped</option>
                  </select>
                </label>

                <fieldset className="watchlist-modal-progress">
                  <legend>
                    Episodes watched ({selectedEntry.progress}
                    {selectedAnime.episodes !== null
                      ? ` / ${selectedAnime.episodes}`
                      : ""}
                    )
                  </legend>

                  {selectedAnime.episodes === null ? (
                    <p>Episode count unavailable.</p>
                  ) : (
                    <div className="watchlist-episode-list">
                      {Array.from(
                        { length: selectedAnime.episodes },
                        (_, index) => index + 1,
                      ).map((episode) => {
                        const isWatched = episode <= selectedEntry.progress;
                        const isNextEpisode =
                          episode === selectedEntry.progress + 1;

                        return (
                          <label key={episode}>
                            <input
                              type="checkbox"
                              checked={isWatched}
                              disabled={!isWatched && !isNextEpisode}
                              onChange={(event) => {
                                const newProgress = event.target.checked
                                  ? episode
                                  : episode - 1;

                                void handleEditWatchlistEntry(
                                  selectedEntry.anime_id,
                                  selectedEntry.status,
                                  newProgress,
                                );
                              }}
                            />
                            Episode {episode}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </fieldset>
              </>
            ) : undefined
          }
        />
      )}
    </main>
  );
}
