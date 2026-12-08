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
import { EmptyState } from "../components/EmptyState.tsx";
import { useRelatedAnime } from "../hooks/useRelatedAnime";
import type { WatchlistDisplayStatus } from "../hooks/useWatchlistController.ts";
import { getStatusLayoutClassName } from "../utils/getStatusLayoutClassName.ts";
import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router/internal/react-server-client";
import { useFavoritesContext } from "../context/favorites/useFavoritesContext";
import { useBackToTopButton } from "../hooks/useBackToTopButton";
import { ArrowUp } from "lucide-react";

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
    setUpdateError,
    editWatchlistEntry: editWatchlistEntryFromContext,
    watchingAnime,
    completedAnime,
    planningAnime,
    pausedAnime,
    droppedAnime,
    allAnime,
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
    relatedAnimeCache,
    watchlistAnimeToDisplay,
    isDisplayedStatusAutomatic,
    handleAutomaticDisplayedStatusChange,
    setIsAllManuallySelected,
    isAllManuallySelected,
    handleSectionHeaderClick,
    handleMobileDisplayedStatusChange,
    isMobile,
    showFavoritesOnly,
    isTablet,
  } = useWatchlistContext();

  const { showBackToTop } = useBackToTopButton();

  const { favorites, handleAddToFavorites, handleRemoveFromFavorites } =
    useFavoritesContext();

  const [skipWatchlistDeleteConfirmation, setSkipWatchlistDeleteConfirmation] =
    useState(false);

  const [skipFavoriteRemovalConfirmation, setSkipFavoriteRemovalConfirmation] =
    useState(false);

  const { viewMode, setViewMode } = catalogViewMode;

  const { selectedAnime, modalRef, openAnimeModal, closeAnimeModal } =
    useAnimeModal();

  const { handleOpenRelatedAnime, prefetchRelatedAnime } = useRelatedAnime(
    openAnimeModal,
    relatedAnimeCache,
  );

  const fetchedAnime = animeData.anime;

  async function handleEditWatchlistEntry(
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) {
    try {
      await editWatchlistEntryFromContext(animeId, status, progress);
    } catch (error) {
      console.error("Error editing watchlist entry:", error);
      throw error;
    }
  }

  const previousIsMobile = useRef(isMobile || isTablet);

  useEffect(() => {
    if (
      (isMobile || isTablet) &&
      !previousIsMobile.current &&
      displayedStatus.length > 1
    ) {
      handleMobileDisplayedStatusChange("all");
    }

    if (
      !isMobile &&
      !isTablet &&
      previousIsMobile.current &&
      displayedStatus.length === 1
    ) {
      handleMobileDisplayedStatusChange(displayedStatus[0]);
    }

    previousIsMobile.current = isMobile || isTablet;
  }, [isMobile, handleMobileDisplayedStatusChange, isTablet, displayedStatus]);

  function handleAnimeSelected(animeId: number) {
    const anime = animeWatchlist.find((item) => item.id === animeId);

    if (!anime) {
      return;
    }

    setUpdateError(null);
    openAnimeModal(anime, document.activeElement as HTMLElement);
  }

  function handleAnimeSelect(anime: AniListAnime, cardElement: HTMLElement) {
    setUpdateError(null);
    openAnimeModal(anime, cardElement);
  }

  async function handleAddToWatchlist(animeId: number) {
    const anime =
      animeData.anime.find((item) => item.id === animeId) ??
      relatedAnimeCache.current.get(animeId) ??
      (selectedAnime?.id === animeId ? selectedAnime : null);

    if (!anime) {
      throw new Error("Could not find the selected anime.");
    }

    await addToWatchlist(anime);
  }

  async function handleRemoveFromWatchlist(animeId: number) {
    await removeFromWatchlist(animeId);
  }

  function handleOperationModeChange(mode: "normal" | "organize") {
    setOperationMode(mode);

    if (mode === "normal") {
      setSkipWatchlistDeleteConfirmation(false);
      setSkipFavoriteRemovalConfirmation(false);
    }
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

  const favoriteAnimeIds = new Set(
    favorites.map((favorite) => favorite.anime_id),
  );
  const displayedWatchlistAnime = showFavoritesOnly
    ? watchlistAnimeToDisplay.filter((anime) => favoriteAnimeIds.has(anime.id))
    : watchlistAnimeToDisplay;

  const filteredAnimeIds = new Set(
    displayedWatchlistAnime.map((anime) => anime.id),
  );

  const filteredWatchingAnime = watchingAnime.filter((anime) =>
    filteredAnimeIds.has(anime.id),
  );

  const filteredPlanningAnime = planningAnime.filter((anime) =>
    filteredAnimeIds.has(anime.id),
  );

  const filteredCompletedAnime = completedAnime.filter((anime) =>
    filteredAnimeIds.has(anime.id),
  );

  const filteredPausedAnime = pausedAnime.filter((anime) =>
    filteredAnimeIds.has(anime.id),
  );

  const filteredDroppedAnime = droppedAnime.filter((anime) =>
    filteredAnimeIds.has(anime.id),
  );

  const filteredAllAnime = allAnime.filter((anime) => {
    if (!filteredAnimeIds.has(anime.id)) return false;

    const entry = entries.find((entry) => entry.anime_id === anime.id);

    if (!entry) return false;

    return (
      displayedStatus.includes("all") ||
      displayedStatus.includes(
        entry.status.toLowerCase() as WatchlistDisplayStatus,
      )
    );
  });

  const matchingStatuses = useMemo(() => {
    const filteredIds = new Set(
      displayedWatchlistAnime.map((anime) => anime.id),
    );

    return [
      ...(watchingAnime.some((anime) => filteredIds.has(anime.id))
        ? (["watching"] as const)
        : []),
      ...(planningAnime.some((anime) => filteredIds.has(anime.id))
        ? (["planning"] as const)
        : []),
      ...(completedAnime.some((anime) => filteredIds.has(anime.id))
        ? (["completed"] as const)
        : []),
      ...(pausedAnime.some((anime) => filteredIds.has(anime.id))
        ? (["paused"] as const)
        : []),
      ...(droppedAnime.some((anime) => filteredIds.has(anime.id))
        ? (["dropped"] as const)
        : []),
    ];
  }, [
    displayedWatchlistAnime,
    watchingAnime,
    planningAnime,
    completedAnime,
    pausedAnime,
    droppedAnime,
  ]);

  const hasSubmittedFilters =
    searchMode === "watchlist"
      ? search.watchlistSubmittedQuery.trim() !== "" ||
        search.watchlistFormatOptions.length > 0 ||
        search.watchlistGenreOptions.length > 0
      : search.submittedQuery.trim() !== "" ||
        search.formatOptions.length > 0 ||
        search.genreOptions.length > 0;

  const hasNoSearchResults = displayedWatchlistAnime.length === 0;

  const mobileAllSectionTitle = displayedStatus
    .map((status) => status.charAt(0).toUpperCase() + status.slice(1))
    .join(", ");

  useEffect(() => {
    if (searchMode !== "watchlist") return;

    if ((isMobile || isTablet) && displayedStatus.includes("all")) return;

    if (!hasSubmittedFilters) {
      if (isDisplayedStatusAutomatic) {
        handleAutomaticDisplayedStatusChange([]);
      }

      setIsAllManuallySelected(false);
      return;
    }

    if (isAllManuallySelected && displayedStatus.includes("all")) {
      return;
    }

    // preserve manually selected statuses.
    if (!displayedStatus.includes("all") && !isDisplayedStatusAutomatic) {
      return;
    }

    if (matchingStatuses.length === 0) return;

    const statusesAreEqual =
      displayedStatus.length === matchingStatuses.length &&
      matchingStatuses.every((status) => displayedStatus.includes(status));

    if (!statusesAreEqual || !isDisplayedStatusAutomatic) {
      handleAutomaticDisplayedStatusChange(matchingStatuses);
    }
  }, [
    searchMode,
    hasSubmittedFilters,
    isDisplayedStatusAutomatic,
    displayedStatus,
    matchingStatuses,
    handleAutomaticDisplayedStatusChange,
    isAllManuallySelected,
    setIsAllManuallySelected,
    isMobile,
    isTablet,
  ]);

  return (
    <main className="watchlist-page">
      <BoximeHeader
        onPage="watchlist"
        currentUser={currentUser}
        isCheckingSession={isCheckingSession}
        onLogout={onLogout}
      />

      <WatchlistController
        isAllManuallySelected={isAllManuallySelected}
        matchingStatuses={matchingStatuses}
        submittedQuery={
          searchMode === "watchlist"
            ? search.watchlistSubmittedQuery
            : search.submittedQuery
        }
        searchMode={searchMode}
        submittedFormatOptions={
          searchMode === "watchlist"
            ? search.watchlistFormatOptions
            : search.submittedFormatOptions
        }
        submittedGenreOptions={
          searchMode === "watchlist"
            ? search.watchlistGenreOptions
            : search.submittedGenreOptions
        }
        availableGenres={genres}
        setSearchMode={setSearchMode}
        query={
          searchMode === "watchlist" ? search.watchlistQuery : search.query
        }
        onFormSubmit={animeSearch.handleSearchSubmit}
        onFormClear={
          searchMode === "watchlist"
            ? search.handleWatchlistFormClear
            : search.handleFormClear
        }
        onQueryChange={
          searchMode === "watchlist"
            ? search.handleWatchlistQueryChange
            : search.handleQueryChange
        }
        isLoading={animeData.isLoading}
        sortOption={search.sortOption}
        onSortChange={search.handleSortChange}
        formatOptions={
          searchMode === "watchlist"
            ? search.watchlistFormatOptions
            : search.formatOptions
        }
        genreOptions={
          searchMode === "watchlist"
            ? search.watchlistGenreOptions
            : search.genreOptions
        }
        onFormatChange={
          searchMode === "watchlist"
            ? search.handleWatchlistFormatOptionsChange
            : search.handleFormatOptionsChange
        }
        onGenreChange={
          searchMode === "watchlist"
            ? search.handleWatchlistGenreOptionsChange
            : search.handleGenreOptionsChange
        }
        onFormatClear={
          searchMode === "watchlist"
            ? search.handleWatchlistFormatClear
            : search.handleFormatClear
        }
        onGenreClear={
          searchMode === "watchlist"
            ? search.handleWatchlistGenreClear
            : search.handleGenreClear
        }
        onFilterSubmit={animeSearch.handleFilterSubmit}
        animeCardViewMode={viewMode}
        setAnimeCardViewMode={setViewMode}
        operationMode={operationMode}
        setOperationMode={handleOperationModeChange}
        displayedStatus={displayedStatus}
        handleDisplayedStatusChange={handleDisplayedStatusChange}
        handleMobileDisplayedStatusChange={handleMobileDisplayedStatusChange}
        entryCardViewMode={entryCardViewMode}
        setEntryCardViewMode={setEntryCardViewMode}
        animeToDisplay={animeToDisplay}
        watchlistSortOption={watchlistSortOption}
        onWatchlistSortChange={setWatchlistSortOption}
      />

      {searchMode === "watchlist" ? (
        <div
          className={`watchlist-main-content ${getStatusLayoutClassName(displayedStatus)}`}
        >
          {isCheckingSession ? (
            <p>Checking your account...</p>
          ) : !currentUser ? (
            <div className="watchlist-page-sign-in-prompt">
              <Link
                className="watchlist-page-sign-in-prompt-link"
                to="/login"
                state={{
                  from: {
                    pathname: "/watchlist",
                    search: "?mode=watchlist",
                  },
                }}
              >
                Sign in to view your watchlist
              </Link>
            </div>
          ) : (hasSubmittedFilters || showFavoritesOnly) &&
            hasNoSearchResults ? (
            <EmptyState
              emptyStateOwner="watchlist"
              filterType="submitted"
              search={search}
              animeData={animeData}
              searchMode="watchlist"
            />
          ) : (
            <>
              <WatchlistSection
                status="all"
                mobileSectionTitle={mobileAllSectionTitle}
                sectionTitle="All"
                sectionClassName="watchlist-all-section"
                animeList={filteredAllAnime}
                operationMode={operationMode}
                isLoading={isLoading}
                entries={entries}
                onAnimeSelected={handleAnimeSelected}
                error={error}
                watchlistSortOptions={watchlistSortOption}
                displayedStatus={displayedStatus}
                onDelete={handleRemoveFromWatchlist}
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
                onSectionHeaderClick={handleSectionHeaderClick}
              />

              {[
                {
                  status: "watching",
                  title: "Watching",
                  className: "watching-section",
                  anime: filteredWatchingAnime,
                },
                {
                  status: "planning",
                  title: "Planning",
                  className: "planning-section",
                  anime: filteredPlanningAnime,
                },

                {
                  status: "paused",
                  title: "Paused",
                  className: "paused-section",
                  anime: filteredPausedAnime,
                },

                {
                  status: "completed",
                  title: "Completed",
                  className: "completed-section",
                  anime: filteredCompletedAnime,
                },
                {
                  status: "dropped",
                  title: "Dropped",
                  className: "dropped-section",
                  anime: filteredDroppedAnime,
                },
              ]
                .filter(
                  (section) =>
                    (displayedStatus.includes("all") ||
                      displayedStatus.includes(
                        section.status as WatchlistDisplayStatus,
                      )) &&
                    (!hasSubmittedFilters ||
                      isAllManuallySelected ||
                      (!isDisplayedStatusAutomatic &&
                        !displayedStatus.includes("all")) ||
                      section.anime.length > 0),
                )
                .map((section) => (
                  <WatchlistSection
                    status={
                      section.status as Exclude<WatchlistDisplayStatus, "all">
                    }
                    onSectionHeaderClick={handleSectionHeaderClick}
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
                    onDelete={handleRemoveFromWatchlist}
                    operationMode={operationMode}
                    displayedStatus={displayedStatus}
                    key={section.status}
                    watchlistSortOptions={watchlistSortOption}
                    sectionTitle={section.title}
                    sectionClassName={section.className}
                    animeList={section.anime}
                    isLoading={isLoading}
                    entries={entries}
                    onAnimeSelected={handleAnimeSelected}
                    error={error}
                  />
                ))}
            </>
          )}

          {showBackToTop && (
            <button
              className="back-to-top"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              aria-label="Back to top"
            >
              <ArrowUp strokeWidth={3} size={20} />
            </button>
          )}
        </div>
      ) : (
        <div className="watchlist-catalog-content">
          {fetchedAnime.length > 0 ? (
            <>
              <div
                className={`watchlist-anime-grid ${viewMode === "list" ? "list-view" : "grid-view"}`}
              >
                {animeToDisplay.length > 0 ? (
                  animeToDisplay.map((item) => (
                    <AnimeCard
                      isFavorited={favorites.some(
                        (favorite) => favorite.anime_id === item.id,
                      )}
                      onAddToFavorites={handleAddToFavorites}
                      onRemoveFromFavorites={handleRemoveFromFavorites}
                      setUpdateError={setUpdateError}
                      updateError={updateError}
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
                        entries.find((entry) => entry.anime_id === item.id) ??
                        null
                      }
                      onAddToWatchlist={handleAddToWatchlist}
                      onRemoveFromWatchlist={handleRemoveFromWatchlist}
                      onSelect={handleAnimeSelect}
                    />
                  ))
                ) : (
                  <EmptyState
                    emptyStateOwner="catalog"
                    filterType="local"
                    animeData={animeData}
                    search={search}
                    handleFilterSubmit={animeSearch.handleFilterSubmit}
                  />
                )}
              </div>
              {animeData.hasNextPage && animeToDisplay.length > 0 && (
                <button
                  type="button"
                  className="load-more-button"
                  onClick={() => {
                    animeSearch.handleFilterSubmit();
                    animeData.loadMoreAnime({
                      searchTerm: search.submittedQuery,
                      requestSort: search.sortOption,
                      genres: search.submittedGenreOptions,
                      formats: search.submittedFormatOptions,
                    });
                  }}
                  disabled={animeData.isLoading}
                >
                  {animeData.isLoading ? "Loading..." : "Load more anime"}
                </button>
              )}
            </>
          ) : (
            <EmptyState
              animeData={animeData}
              search={search}
              emptyStateOwner="catalog"
              filterType="submitted"
            />
          )}
          {showBackToTop && (
            <button
              className="back-to-top"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              aria-label="Back to top"
            >
              <ArrowUp strokeWidth={3} size={20} />
            </button>
          )}
        </div>
      )}

      {selectedAnime && (
        <AnimeModal
          onPrefetchRelatedAnime={prefetchRelatedAnime}
          onOpenRelatedAnime={handleOpenRelatedAnime}
          setUpdateError={setUpdateError}
          anime={selectedAnime}
          onClose={closeAnimeModal}
          onRemoveFromWatchlist={handleRemoveFromWatchlist}
          modalRef={modalRef}
          onAddToWatchlist={handleAddToWatchlist}
          isSignedIn={currentUser !== null}
          watchlistEntry={selectedEntry}
          onEditWatchlistEntry={handleEditWatchlistEntry}
          updateError={updateError}
        />
      )}
    </main>
  );
}
