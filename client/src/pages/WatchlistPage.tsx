import { useEffect, useRef, useState } from "react";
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
  } = useWatchlistContext();

  const { viewMode, setViewMode } = catalogViewMode;

  const [selectedAnimeId, setSelectedAnimeId] = useState<number | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedEntry = useRef<HTMLButtonElement | null>(null);

  // Modal focus trap and Escape key handling.
  useEffect(() => {
    if (selectedAnimeId === null) {
      lastFocusedEntry.current?.focus();
      return;
    }

    document.body.style.overflow = "hidden";

    function handleModalKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedAnimeId(null);
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const modal = modalRef.current;

      if (!modal) {
        return;
      }

      const focusableElements = modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleModalKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleModalKeyDown);
    };
  }, [selectedAnimeId]);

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
    lastFocusedEntry.current = document.activeElement as HTMLButtonElement;
    setSelectedAnimeId(animeId);
  }

  const animeById = new Map(animeWatchlist.map((anime) => [anime.id, anime]));

  const selectedAnime: AniListAnime | null =
    animeById.get(selectedAnimeId ?? -1) ?? null;

  const selectedEntry = entries.find(
    (entry) => entry.anime_id === selectedAnimeId,
  );

  console.log("Available genres in WatchlistPage:", animeData.genres);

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
      />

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

        {selectedAnime && selectedEntry && (
          <AnimeModal
            anime={selectedAnime}
            onClose={() => setSelectedAnimeId(null)}
            modalRef={modalRef}
            actions={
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
            }
          />
        )}
      </div>
    </main>
  );
}
