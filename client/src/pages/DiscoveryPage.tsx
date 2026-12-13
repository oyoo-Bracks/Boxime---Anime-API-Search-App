import { useState, useEffect, useRef } from "react";
import { useAnimeCatalog } from "../hooks/useAnimeCatalog";
import { useAnimeContext } from "../context/anime/useAnimeContext.ts";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext.ts";
import { useAnimeSearch } from "../hooks/useAnimeSearch.ts";
import type { AniListAnime, BoximeSortOptions } from "../types/anime.ts";
import { AnimeModal } from "../components/AnimeModal.tsx";
import { AnimeCard } from "../components/AnimeCard.tsx";
import { BoximeHeader } from "../components/BoximeHeader.tsx";
import { SortControl } from "../components/SortControl.tsx";
import { SearchForm } from "../components/SearchForm.tsx";
import "../styles/discoveryPage.css";
import { Link } from "react-router";
import type { User } from "../api/auth.ts";
import { mockAnime, mockWatchlistEntries } from "../data/mockAnime.ts";
import { FilterControls } from "../components/FilterControls.tsx";
import { ViewToggle } from "../components/ViewToggle.tsx";
import { FilterIndicator } from "../components/FilterIndicator.tsx";
import { useAnimeModal } from "../hooks/useAnimeModal.ts";
import { ResultCount } from "../components/ResultCount.tsx";
import { EmptyState } from "../components/EmptyState.tsx";
import type { WatchlistEntry } from "../api/watchlist.ts";
import { useRelatedAnime } from "../hooks/useRelatedAnime.ts";
import { Plus } from "lucide-react";
import { useNotesContext } from "../context/notes/useNotesContext";
import { AddNotesModal } from "../components/notes/AddNotesModal";
import { dateDisplayFormat } from "../utils/dateDisplayFormat";
import { ViewNoteModal } from "../components/notes/ViewNotesModal";
import { useFavoritesContext } from "../context/favorites/useFavoritesContext";
import { useNotesModal } from "../hooks/useNotesModal.tsx";
import { useNotificationContext } from "../context/notification/useNotificationContext.ts";
import { ArrowUp } from "lucide-react";
import { LoadingStateImages } from "../components/LoadingStateImages.tsx";

const USE_MOCK_DATA = false;

type DiscoveryPageProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
  onLogout?: () => Promise<void>;
};

export function DiscoveryPage({
  currentUser,
  isCheckingSession,
  onLogout,
}: DiscoveryPageProps) {
  console.log("CurrentUser in DiscoveryPage: ", currentUser);
  const animeData = useAnimeContext();
  const { relatedAnimeCache } = animeData;
  const { search, handleSearchSubmit, handleFilterSubmit } = useAnimeSearch({
    getAnime: animeData.getAnime,
    search: animeData.search,
  });

  const {
    entries: watchlistEntries,
    animeWatchlist,
    isLoading: watchlistPreviewLoading,
    error: watchlistPreviewError,
    updateError,
    setUpdateError,
    addToWatchlist,
    removeFromWatchlist,
    editWatchlistEntry: editWatchlistEntryFromContext,
    isMobile,
    isTablet,
  } = useWatchlistContext();

  const { showNotification } = useNotificationContext();

  const { heroLeftAnime, heroRightRandomAnime } = animeData;

  const { favorites, handleAddToFavorites, handleRemoveFromFavorites } =
    useFavoritesContext();

  const { selectedAnime, modalRef, openAnimeModal, closeAnimeModal } =
    useAnimeModal();

  const { handleOpenRelatedAnime, prefetchRelatedAnime } = useRelatedAnime(
    openAnimeModal,
    relatedAnimeCache,
  );
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);

  const [showBackToTop, setShowBackToTop] = useState(false);

  const { genres, initializeAnimeData, fetchAnimeCatalog } = animeData;
  const { viewMode, setViewMode } = animeData.catalogViewMode;
  const initialAnime = animeData.initialAnime;

  const fetchedAnime = animeData.anime;

  const { animeToDisplay } = useAnimeCatalog({
    anime: fetchedAnime,
    formats: search.formatOptions,
    genres: search.genreOptions,
    sortOption: search.sortOption,
    displayedQuery: search.submittedQuery,
  });

  const {
    notes,
    isLoading: isNotesLoading,
    error,
    setError,
    createNote,
    editNote,
    removeNote,
  } = useNotesContext();

  useEffect(() => {
    if (animeData.heroAnimeCacheVersion > 0) {
      console.log("HeroAnimeCache populated ", animeData.heroAnimeCache);
    }
  }, [animeData.heroAnimeCacheVersion, animeData.heroAnimeCache]);

  // loads the watchlist entries
  const previewEntries = USE_MOCK_DATA
    ? mockWatchlistEntries
    : watchlistEntries;

  const previewAnime = USE_MOCK_DATA ? mockAnime : animeWatchlist;
  const sideWatchlist = previewEntries
    .toSorted((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .flatMap((entry) => {
      const anime = previewAnime.find((item) => item.id === entry.anime_id);
      return anime ? [{ entry, anime }] : [];
    });

  const isHeroLeftLoading =
    animeData.heroAnimeLoading ||
    (!heroLeftAnime && animeData.heroAnimeCache.size > 0);

  console.log("animeToDisplay Structure: ", animeToDisplay[0]);

  // fetch the unfiltered catalog when the page first loads, the sort changes,
  // or the search is cleared. Search results are fetched by handleSearchSubmit.
  useEffect(() => {
    if (search.submittedQuery) return;

    if (genres.length === 0) {
      void initializeAnimeData();
      return;
    }

    void fetchAnimeCatalog({
      requestSort: search.submittedSortOption,
      genres: search.submittedGenreOptions,
      formats: search.submittedFormatOptions,
    });
  }, [
    search.submittedQuery,
    search.submittedSortOption,
    search.submittedGenreOptions,
    search.submittedFormatOptions,
    genres.length,
    initializeAnimeData,
    fetchAnimeCatalog,
  ]);

  // for showing the back-to-top button when the user scrolls down.
  useEffect(() => {
    function handleScroll() {
      setShowBackToTop(window.scrollY > 400);
    }

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const lastNotifiedError = useRef<string | null>(null);

  useEffect(() => {
    if (!animeData.error || animeData.isLoading) {
      lastNotifiedError.current = null;
      return;
    }

    if (lastNotifiedError.current === animeData.error) return;

    lastNotifiedError.current = animeData.error;

    showNotification(
      "AniList is currently unavailable. Please try again later.",
      "error",
    );
  }, [animeData.error, animeData.isLoading, showNotification]);

  function handleAnimeSelect(anime: AniListAnime, cardElement: HTMLElement) {
    setUpdateError(null);
    openAnimeModal(anime, cardElement);
  }

  function handleSortOptionChange(option: BoximeSortOptions) {
    search.handleSortChange(option);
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

  const {
    selectedNote,
    openNotesModal,
    closeNotesModal,
    modalRef: notesModalRef,
  } = useNotesModal();

  const selectedWatchlistEntry = watchlistEntries.find(
    (entry) => entry.anime_id === selectedAnime?.id,
  );

  const isWatchlistPreviewLoading =
    !USE_MOCK_DATA && Boolean(currentUser) && watchlistPreviewLoading;

  const heroRightEntry = currentUser ? sideWatchlist[0] : undefined;

  const heroRightAnime =
    heroRightEntry?.anime ??
    (isCheckingSession || isWatchlistPreviewLoading
      ? null
      : heroRightRandomAnime);

  const isHeroRightLoading =
    (!USE_MOCK_DATA && isCheckingSession) ||
    isWatchlistPreviewLoading ||
    (!heroRightAnime &&
      (animeData.heroAnimeLoading || animeData.heroAnimeCache.size > 0));
  const statEntries = USE_MOCK_DATA ? mockWatchlistEntries : watchlistEntries;

  const watchlistStats = [
    { label: "Watching", status: "WATCHING" },
    { label: "Planning", status: "PLANNING" },
    { label: "Completed", status: "COMPLETED" },
    { label: "Dropped", status: "DROPPED" },
    { label: "Paused", status: "PAUSED" },
  ].map(({ label, status }) => ({
    label,
    count: statEntries.filter((entry) => entry.status === status).length,
  }));

  console.log("InitialAnime: ", initialAnime);

  // Lock background scrolling while the modal is open.
  useEffect(() => {
    if (!isAddNoteModalOpen) {
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isAddNoteModalOpen]);

  return (
    <>
      <div
        className="app"
        inert={!!selectedAnime || !!isAddNoteModalOpen || !!selectedNote}
      >
        <BoximeHeader
          onPage="home"
          currentUser={currentUser}
          isCheckingSession={isCheckingSession}
          onLogout={onLogout}
        />

        <figure className="hero-art hero-art-left">
          <div
            className="hero-art-container"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();

                if (heroLeftAnime) {
                  handleAnimeSelect(
                    heroLeftAnime,
                    event.currentTarget as HTMLElement,
                  );
                }
              }
            }}
            onClick={(event) => {
              if (heroLeftAnime) {
                handleAnimeSelect(
                  heroLeftAnime,
                  event.currentTarget as HTMLElement,
                );
              }
            }}
          >
            {isHeroLeftLoading ? (
              <LoadingStateImages
                className="hero-art-loading"
                textContent="Loading..."
              />
            ) : heroLeftAnime ? (
              <>
                <img
                  src={
                    heroLeftAnime.coverImage.extraLarge ||
                    heroLeftAnime.coverImage.large ||
                    undefined
                  }
                  alt=""
                />

                <figcaption>
                  <span className="anime-title-caption">
                    {heroLeftAnime.title.english ?? heroLeftAnime.title.romaji}
                  </span>
                </figcaption>
              </>
            ) : (
              <div
                className="hero-art hero-art-left hero-art-empty"
                aria-hidden="true"
              >
                {" "}
                <p className="hero-art-empty-text">
                  Could not load suggestions.
                </p>{" "}
              </div>
            )}
          </div>
        </figure>

        <section className="hero" id="discover">
          <div className="hero-message">
            <div className="top-message">
              <p className="eyebrow">
                <span className="status-dot" />A new favorite story awaits
              </p>
            </div>

            <div className="middle-message">
              <h1>
                Find your next
                <br />
                <span>world to fall into.</span>
              </h1>
            </div>

            <div className="bottom-message">
              <p className="hero-description">
                Discover anime, explore new worlds, and start keeping track of
                the stories that stay with you.
              </p>
            </div>
          </div>

          <div className="hero-search">
            <SearchForm
              submittedQuery={search.submittedQuery}
              className="search-form"
              query={search.query}
              isLoading={animeData.isLoading}
              onFormSubmit={handleSearchSubmit}
              onFormClear={search.handleFormClear}
              onQueryChange={search.handleQueryChange}
            />

            <p className="search-hint">
              Start with a title you love. There’s always another story.
            </p>

            {animeData.error ? (
              <p className="error-message">{animeData.error}</p>
            ) : (
              !isMobile &&
              !isTablet && (
                <p
                  className={`loading-message ${animeData.isLoading ? "visible" : "invisible"}`}
                >
                  {animeData.isLoading
                    ? animeData.loadingMessage
                    : "loading anime..."}
                </p>
              )
            )}
          </div>

          <div className="hero-stats-container">
            {currentUser ? (
              <Link
                to="/watchlist"
                className={`hero-stats ${!currentUser ? "not-signed-in" : ""} ${isWatchlistPreviewLoading ? "loading" : ""}`}
                aria-labelledby="hero-stats-title"
              >
                <h2 id="hero-stats-title">My Stats</h2>

                {isCheckingSession && !USE_MOCK_DATA ? (
                  <p className="hero-stats-message">Checking your account...</p>
                ) : !currentUser && !USE_MOCK_DATA ? (
                  <p className="hero-stats-message">
                    <Link to="/login">Sign in</Link> to see your list stats.
                  </p>
                ) : isWatchlistPreviewLoading ? (
                  <p className="hero-stats-message">Loading your list...</p>
                ) : (
                  <>
                    <div className="hero-stats-total">
                      <strong>{statEntries.length}</strong>
                      <span>titles in your list</span>
                    </div>

                    <ul className="hero-stats-list">
                      {watchlistStats.map(({ label, count }) => (
                        <li key={label}>
                          <span>{label}</span>
                          <strong>{count}</strong>
                        </li>
                      ))}
                    </ul>

                    {USE_MOCK_DATA && (
                      <p className="hero-stats-note">Sample stats</p>
                    )}
                  </>
                )}
              </Link>
            ) : (
              <div
             
                className={`hero-stats ${!currentUser ? "not-signed-in" : ""} ${isWatchlistPreviewLoading ? "loading" : ""}`}
                aria-labelledby="hero-stats-title"
              >
                <h2 id="hero-stats-title">My Stats</h2>

                {isCheckingSession && !USE_MOCK_DATA ? (
                  <p className="hero-stats-message">Checking your account...</p>
                ) : !currentUser && !USE_MOCK_DATA ? (
                  <p className="hero-stats-message">
                    <Link to="/login">Sign in</Link> to see your list stats.
                  </p>
                ) : isWatchlistPreviewLoading ? (
                  <p className="hero-stats-message">Loading your list...</p>
                ) : (
                  <>
                    <div className="hero-stats-total">
                      <strong>{statEntries.length}</strong>
                      <span>titles in your list</span>
                    </div>

                    <ul className="hero-stats-list">
                      {watchlistStats.map(({ label, count }) => (
                        <li key={label}>
                          <span>{label}</span>
                          <strong>{count}</strong>
                        </li>
                      ))}
                    </ul>

                    {USE_MOCK_DATA && (
                      <p className="hero-stats-note">Sample stats</p>
                    )}
                  </>
                )}
              </div>
            )}

            <Link
              to="/watchlist"
              className={`hero-stats ${!currentUser ? "not-signed-in" : ""} ${isWatchlistPreviewLoading ? "loading" : ""}`}
              aria-labelledby="hero-stats-title"
            >
              <h2 id="hero-stats-title">My Stats</h2>

              {isCheckingSession && !USE_MOCK_DATA ? (
                <p className="hero-stats-message">Checking your account...</p>
              ) : !currentUser && !USE_MOCK_DATA ? (
                <p className="hero-stats-message">
                  <Link to="/login">Sign in</Link> to see your list stats.
                </p>
              ) : isWatchlistPreviewLoading ? (
                <p className="hero-stats-message">Loading your list...</p>
              ) : (
                <>
                  <div className="hero-stats-total">
                    <strong>{statEntries.length}</strong>
                    <span>titles in your list</span>
                  </div>

                  <ul className="hero-stats-list">
                    {watchlistStats.map(({ label, count }) => (
                      <li key={label}>
                        <span>{label}</span>
                        <strong>{count}</strong>
                      </li>
                    ))}
                  </ul>

                  {USE_MOCK_DATA && (
                    <p className="hero-stats-note">Sample stats</p>
                  )}
                </>
              )}
            </Link>
          </div>
        </section>

        <section className="catalog-section" id="featured">
          <div className="section-heading">
            <div className="section-heading-text">
              <p className="section-kicker">A FEW PLACES TO BEGIN</p>
              <h2>
                {animeData.displayedQuery
                  ? `Search results for "${animeData.displayedQuery}"`
                  : "Stories worth discovering"}
              </h2>
            </div>

            {!isMobile && (
              <FilterIndicator
                onGenreClear={search.handleGenreClear}
                className="selected-filter-indicator"
                genreOptions={search.genreOptions}
              />
            )}

            <ResultCount animeToDisplay={animeToDisplay} />
          </div>

          <div className="catalog-controls">
            <SortControl
              sortOwner="catalog"
              submittedQuery={search.submittedQuery}
              isLoading={animeData.isLoading}
              sortOption={search.sortOption}
              onCatalogSortChange={handleSortOptionChange}
            />

            <FilterControls
              availableGenres={genres}
              submittedGenreOptions={search.submittedGenreOptions}
              submittedFormatOptions={search.submittedFormatOptions}
              genreOptions={search.genreOptions}
              className="filter-controls discovery-filters"
              formatOptions={search.formatOptions}
              onFormatChange={search.handleFormatOptionsChange}
              onGenreChange={search.handleGenreOptionsChange}
              onFilterSubmit={handleFilterSubmit}
              onFormatClear={search.handleFormatClear}
              onGenreClear={search.handleGenreClear}
            />

            <ViewToggle viewMode={viewMode} setViewMode={setViewMode} />
          </div>

          {initialAnime.length === 0 ? (
            animeData.error ? (
              <p className="error-message">Error loading anime data</p>
            ) : (
              <div className="initial-load">Loading...</div>
            )
          ) : fetchedAnime.length > 0 ? (
            <>
              <div
                className={`anime-grid ${viewMode === "list" ? "list-view" : "grid-view"}`}
              >
                {animeToDisplay.length > 0 &&
                  animeToDisplay.map((item) => (
                    <AnimeCard
                      isFavorited={favorites.some(
                        (favorite) => favorite.anime_id === item.id,
                      )}
                      onAddToFavorites={handleAddToFavorites}
                      onRemoveFromFavorites={handleRemoveFromFavorites}
                      updateError={updateError}
                      setUpdateError={setUpdateError}
                      viewMode={viewMode}
                      key={item.id}
                      anime={item}
                      isCheckingSession={isCheckingSession}
                      isReadOnly={USE_MOCK_DATA}
                      isSignedIn={currentUser !== null}
                      isInWatchlist={watchlistEntries.some(
                        (entry) => entry.anime_id === item.id,
                      )}
                      watchlistEntry={
                        watchlistEntries.find(
                          (entry) => entry.anime_id === item.id,
                        ) ?? null
                      }
                      onAddToWatchlist={handleAddToWatchlist}
                      onRemoveFromWatchlist={handleRemoveFromWatchlist}
                      onSelect={handleAnimeSelect}
                    />
                  ))}
              </div>

              {animeToDisplay.length === 0 && (
                <EmptyState
                  filterType="local"
                  emptyStateOwner="catalog"
                  animeData={animeData}
                  search={search}
                  handleFilterSubmit={handleFilterSubmit}
                />
              )}

              {animeData.hasNextPage && animeToDisplay.length > 0 && (
                <button
                  type="button"
                  className="load-more-button"
                  onClick={() => {
                    handleFilterSubmit();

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
              emptyStateOwner="catalog"
              filterType="submitted"
              animeData={animeData}
              search={search}
              handleFilterSubmit={handleFilterSubmit}
            />
          )}
        </section>

        <figure className="hero-art hero-art-right">
          <div
            className="hero-art-container"
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();

                if (heroRightAnime) {
                  handleAnimeSelect(
                    heroRightAnime,
                    event.currentTarget as HTMLElement,
                  );
                }
              }
            }}
            tabIndex={0}
            onClick={(event) => {
              if (heroRightAnime) {
                handleAnimeSelect(
                  heroRightAnime,
                  event.currentTarget as HTMLElement,
                );
              }
            }}
          >
            {isHeroRightLoading ? (
              <LoadingStateImages
                className="hero-art-loading"
                textContent={
                  heroRightEntry?.anime
                    ? "Loading Recent Update..."
                    : "Loading..."
                }
              />
            ) : heroRightAnime ? (
              <>
                <img
                  src={
                    heroRightAnime.coverImage.extraLarge ||
                    heroRightAnime.coverImage.large ||
                    undefined
                  }
                  alt=""
                />

                <figcaption>
                  <span className="anime-title-caption">
                    {heroRightAnime.title.english ??
                      heroRightAnime.title.romaji}
                  </span>

                  {heroRightEntry && (
                    <span
                      className={`hero-art-status ${heroRightEntry.entry.status.toLowerCase()}`}
                    >
                      {heroRightEntry.entry.status}
                    </span>
                  )}
                </figcaption>
              </>
            ) : isWatchlistPreviewLoading ? (
              <LoadingStateImages
                className="hero-art-loading"
                textContent="Loading Watchlist Preview..."
              />
            ) : (
              <div
                className="hero-art hero-art-right hero-art-empty"
                aria-hidden="true"
              >
                {" "}
                <p className="hero-art-empty-text">
                  Could not load suggestions.
                </p>{" "}
              </div>
            )}
          </div>
        </figure>

        <div className="side-notes-section">
          <aside
            className="side-panel notes-panel"
            aria-labelledby="notes-title"
          >
            <div className="side-panel-heading">
              <div>
                <h2 id="notes-title">My Notes</h2>
              </div>

              {!isCheckingSession && currentUser && (
                <button
                  type="button"
                  className="add-note-button"
                  aria-label="Add note"
                  title="Add note"
                  onClick={() => {
                    setError(null);
                    setIsAddNoteModalOpen(true);
                  }}
                >
                  <Plus strokeWidth={4} size={15} />
                </button>
              )}
            </div>

            {!currentUser && !isCheckingSession ? (
              <p className="side-panel-note">
                <Link to="/login">Sign in</Link> to view your notes here.
              </p>
            ) : error && notes.length === 0 ? (
              <p className="error-message">{error}</p>
            ) : isCheckingSession || isNotesLoading ? (
              <p className="side-panel-note">Loading your notes...</p>
            ) : notes.length > 0 ? (
              <ul
                className="side-notes-list"
                tabIndex={0}
                aria-label="Your notes, ordered by most recently updated"
              >
                {notes.map((note) => (
                  <li
                    className="side-notes-item"
                    key={note.id}
                    onClick={(event) =>
                      openNotesModal(note, event.currentTarget)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openNotesModal(note, event.currentTarget);
                      }
                    }}
                  >
                    <p className="side-notes-content">{note.content}</p>

                    <div className="side-notes-meta">
                      {note.anime && (
                        <span className="side-notes-anime-title">
                          {note.anime.title.english ?? note.anime.title.romaji}
                        </span>
                      )}

                      <span className="side-notes-date">
                        {dateDisplayFormat(
                          new Date(note.updated_at).toLocaleDateString(),
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="side-panel-note">
                You haven't written any notes yet.
              </p>
            )}
          </aside>
        </div>

        <div className="side-watchlist-section">
          <aside
            className="side-panel watchlist-preview-panel"
            aria-labelledby="watchlist-preview-title"
          >
            <div className="side-panel-heading">
              <div>
                <h2 id="watchlist-preview-title">My Watchlist</h2>
              </div>

              <Link to="/watchlist" aria-label="View your full watchlist">
                View all
              </Link>
            </div>

            {USE_MOCK_DATA ? (
              <>
                <p className="side-panel-note">
                  Ordered by most recently updated.
                </p>

                {sideWatchlist.length > 0 ? (
                  <ul
                    className="side-watchlist-list"
                    tabIndex={0}
                    aria-label="Your anime watchlist, ordered by most recently updated"
                  >
                    {sideWatchlist.map(({ entry, anime: item }) => (
                      <li key={entry.anime_id}>
                        <span>{item.title.english ?? item.title.romaji}</span>

                        <span className="side-anime-meta">
                          {entry.status} · Episode {entry.progress}
                          {item.episodes !== null
                            ? ` / ${item.episodes}`
                            : " eps"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="side-panel-note">
                    Your sample watchlist is empty.
                  </p>
                )}
              </>
            ) : !currentUser && !isCheckingSession ? (
              <p className="side-panel-note">
                <Link to="/login">Sign in</Link> to see your watchlist here.
              </p>
            ) : isCheckingSession || isWatchlistPreviewLoading ? (
              <p className="side-panel-note">Loading your watchlist...</p>
            ) : watchlistPreviewError ? (
              <p className="error-message">{watchlistPreviewError}</p>
            ) : sideWatchlist.length > 0 ? (
              <ul
                className="side-watchlist-list"
                tabIndex={0}
                aria-label="Your anime watchlist, ordered by most recently updated"
              >
                {sideWatchlist.map(({ entry, anime: item }) => (
                  <li
                    onClick={(event) => {
                      console.log("Selected anime: ", item);
                      handleAnimeSelect(item, event.target as HTMLElement);
                    }}
                    key={entry.anime_id}
                  >
                    <span className="side-anime-title">
                      {item.title.english ?? item.title.romaji}
                    </span>

                    <div className="side-anime-meta">
                      <span
                        className={`side-anime-status ${entry.status.toLowerCase()}`}
                      >
                        {entry.status}
                      </span>

                      <span className="side-anime-progress">
                        {item.episodes
                          ? `Episode ${entry.progress} / ${item.episodes}`
                          : "No episodes yet."}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="side-panel-note">
                Your watchlist is empty. Add anime to your list to see them
                here.
              </p>
            )}
          </aside>
        </div>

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

        <footer className="site-footer">
          <section className="footer-top">
            <div>
              <div className="footer-section-container">
                <p className="footer-boxime">Boxime</p>
                <p>Your anime journey, collected in one place.</p>
                <a
                  href="https://github.com/oyoo-Bracks/Boxime---Anime-API-Search-App"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Github Repository
                </a>
              </div>
            </div>

            <div id="about" className="footer-top-about">
              <div className="footer-section-container">
                <p className="footer-about">About</p>
                <p>
                  An anime tracking and community app to organize your
                  watchlist, record reviews, and share your anime journey.
                </p>
              </div>
            </div>

            <div>
              <div className="footer-section-container">
                <p className="footer-credits">Credits</p>
                <p>Anime data is provided by Anilist.</p>
                <p>Anilist API</p>
              </div>
            </div>
          </section>

          <section className="footer-bottom">
            <span>
              &copy; {new Date().getFullYear()} Boxime. All rights reserved.
              Independent fan project. Anime artwork and related rights belong
              to their respective owners.
            </span>
          </section>
        </footer>
      </div>

      {selectedAnime && (
        <AnimeModal
          onPrefetchRelatedAnime={prefetchRelatedAnime}
          onOpenRelatedAnime={handleOpenRelatedAnime}
          key={selectedAnime.id}
          anime={selectedAnime}
          onClose={closeAnimeModal}
          modalRef={modalRef}
          onAddToWatchlist={handleAddToWatchlist}
          onRemoveFromWatchlist={handleRemoveFromWatchlist}
          isSignedIn={currentUser !== null}
          watchlistEntry={selectedWatchlistEntry}
          onEditWatchlistEntry={handleEditWatchlistEntry}
          updateError={updateError}
          setUpdateError={setUpdateError}
        />
      )}

      {isAddNoteModalOpen && (
        <AddNotesModal
          onInspectAnime={(anime, cardElement) => {
            openAnimeModal(anime, cardElement);
          }}
          onClose={() => setIsAddNoteModalOpen(false)}
          onSubmit={async (content, animeId) => {
            await createNote(content, animeId);
            setIsAddNoteModalOpen(false);
          }}
        />
      )}

      {selectedNote && (
        <ViewNoteModal
          onInspectAnime={(anime, cardElement) =>
            openAnimeModal(anime, cardElement)
          }
          note={selectedNote}
          modalRef={notesModalRef}
          onClose={closeNotesModal}
          onUpdate={async (content, animeId) => {
            await editNote(selectedNote.id, content, animeId);
            closeNotesModal();
          }}
          onDelete={async () => {
            await removeNote(selectedNote.id);
            closeNotesModal();
          }}
        />
      )}
    </>
  );
}
