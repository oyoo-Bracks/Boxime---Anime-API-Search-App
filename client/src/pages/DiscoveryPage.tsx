import { useState, useRef, useEffect } from "react";
import type { AniListAnime, AnimeSortOptions } from "../types/anime.ts";
import { fetchAnimeByIds, fetchAnimePage } from "../api/anilist.ts";
import { AnimeModal } from "../components/AnimeModal.tsx";
import { AnimeCard } from "../components/AnimeCard.tsx";
import { SortControl } from "../components/SortControl.tsx";
import { SearchForm } from "../components/SearchForm.tsx";
import "../styles/discoveryPage.css";
import { Link } from "react-router";
import type { User } from "../api/auth.ts";
import { Icons } from "../components/icons/Icons.tsx";
import {
  addAnimeToWatchlist,
  getWatchList,
  removeAnimeFromWatchlist,
  type WatchlistEntry,
} from "../api/watchlist.ts";
import { mockAnime, mockWatchlistEntries } from "../data/mockAnime.ts";
import { mockNotes } from "../data/mockNotes.ts";
import boximeIcon from "../assets/boxime-icon.svg";

// Set to false to use the live AniList API instead of the local sample data.
const USE_MOCK_DATA = false;

type WatchlistPreviewItem = {
  entry: WatchlistEntry;
  anime: AniListAnime;
};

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
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [displayedQuery, setDisplayedQuery] = useState("");
  const [anime, setAnime] = useState<AniListAnime[]>([]);
  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [sortOption, setSortOption] = useState<AnimeSortOptions>("trending");
  const lastFocusedCard = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const lastRequestId = useRef(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [watchlistPreview, setWatchlistPreview] = useState<
    WatchlistPreviewItem[]
  >([]);
  const [watchlistEntries, setWatchlistEntries] = useState<WatchlistEntry[]>(
    [],
  );
  const [watchlistEntriesUserId, setWatchlistEntriesUserId] = useState<
    number | null
  >(null);
  const [watchlistPreviewLoading, setWatchlistPreviewLoading] = useState(false);
  const [watchlistPreviewError, setWatchlistPreviewError] = useState<
    string | null
  >(null);
  const [watchlistPreviewUserId, setWatchlistPreviewUserId] = useState<
    number | null
  >(null);
  const [watchlistRefreshKey, setWatchlistRefreshKey] = useState(0);
  const filteredAnime = anime;
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const sortedAnime =
    submittedQuery || USE_MOCK_DATA
      ? filteredAnime.toSorted((a, b) => {
          if (sortOption === "score") {
            return (b.averageScore ?? 0) - (a.averageScore ?? 0);
          }

          if (sortOption === "trending") {
            return (b.trending ?? 0) - (a.trending ?? 0);
          }

          if (sortOption === "year") {
            return (b.seasonYear ?? 0) - (a.seasonYear ?? 0);
          }

          if (sortOption === "title") {
            const titleA = a.title.english ?? a.title.romaji;
            const titleB = b.title.english ?? b.title.romaji;

            return titleA.localeCompare(titleB);
          }

          return 0;
        })
      : anime;

  const signedInUserId = currentUser?.id;

  useEffect(() => {
    const userId = signedInUserId ?? null;

    function loadMockWatchlist(mockData: WatchlistPreviewItem[]) {
      setWatchlistPreview(mockData);
      setWatchlistEntries(mockWatchlistEntries);
      setWatchlistEntriesUserId(userId);
      setWatchlistPreviewUserId(userId);
      setWatchlistPreviewError(null);
      setWatchlistPreviewLoading(false);
    }

    if (USE_MOCK_DATA) {
      const animeById = new Map(mockAnime.map((item) => [item.id, item]));
      const mockWatchlist = mockWatchlistEntries
        .toSorted((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
        .flatMap((entry) => {
          const animeItem = animeById.get(entry.anime_id);
          return animeItem ? [{ entry, anime: animeItem }] : [];
        });

      loadMockWatchlist(mockWatchlist);
      return;
    }

    if (userId === null) {
      return;
    }

    let isActive = true;

    async function loadWatchlistPreview() {
      setWatchlistPreviewLoading(true);
      setWatchlistPreviewError(null);

      try {
        const entries = await getWatchList();
        if (isActive) {
          setWatchlistEntries(entries);
          setWatchlistEntriesUserId(userId);
        }
        const newestEntries = entries.toSorted(
          (a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at),
        );
        const animeDetails = await fetchAnimeByIds(
          newestEntries.map((entry) => entry.anime_id),
        );
        const animeById = new Map(animeDetails.map((item) => [item.id, item]));
        const previewItems = newestEntries.flatMap((entry) => {
          const animeItem = animeById.get(entry.anime_id);
          return animeItem ? [{ entry, anime: animeItem }] : [];
        });

        if (isActive) {
          setWatchlistPreview(previewItems);
          setWatchlistPreviewUserId(userId);
        }
      } catch (error) {
        if (isActive) {
          setWatchlistPreviewError(
            error instanceof Error
              ? error.message
              : "Could not load your watchlist.",
          );
          setWatchlistPreviewUserId(userId);
        }
      } finally {
        if (isActive) {
          setWatchlistPreviewLoading(false);
        }
      }
    }

    void loadWatchlistPreview();

    return () => {
      isActive = false;
    };
  }, [signedInUserId, watchlistRefreshKey]);

  async function getAnime(
    searchTerm = submittedQuery,
    requestSort: AnimeSortOptions = sortOption,
    appendUnique = false,
  ) {
    const requestId = ++lastRequestId.current;

    if (USE_MOCK_DATA) {
      const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
      const mockResults = mockAnime.filter((item) => {
        const title = `${item.title.english ?? ""} ${item.title.romaji}`;
        return title.toLocaleLowerCase().includes(normalizedSearchTerm);
      });

      setAnime(mockResults);
      setCurrentPage(1);
      setHasNextPage(false);
      setDisplayedQuery(searchTerm);
      setError(null);
      setIsLoading(false);
      setLoadingMessage("");
      return;
    }

    console.log("fetching specific anime for search term:", searchTerm);
    setIsLoading(true);
    setLoadingMessage(`Searching for "${searchTerm}"...`);
    setError(null);
    setCurrentPage(1);
    try {
      const resultPage = await fetchAnimePage({
        searchTerm,
        currentPage: 1,
        sort: requestSort,
      });
      if (requestId !== lastRequestId.current) {
        console.log("ignoring stale response for search term:", searchTerm);
        return;
      }
      const animeResults = resultPage.media;

      if (appendUnique) {
        setAnime((previousAnime) => {
          const knownIds = new Set(previousAnime.map((item) => item.id));
          const newAnime = animeResults.filter((item) => {
            if (knownIds.has(item.id)) {
              return false;
            }

            knownIds.add(item.id);
            return true;
          });

          return [...previousAnime, ...newAnime];
        });
      } else {
        setAnime(animeResults);
      }

      setCurrentPage(resultPage.pageInfo.currentPage);
      setHasNextPage(resultPage.pageInfo.hasNextPage);
      setDisplayedQuery(searchTerm);
    } catch (error) {
      if (requestId === lastRequestId.current) {
        console.error(`Failed to search AniList for "${searchTerm}":`, error);
        setError("Failed to fetch anime data. Please try again later.");
      }
    } finally {
      if (requestId === lastRequestId.current) {
        setIsLoading(false);
      }
    }
  }

  async function loadMoreAnime() {
    if (!hasNextPage || isLoading) {
      return;
    }
    const requestId = ++lastRequestId.current;

    console.log(
      "loading more anime for search term:",
      submittedQuery,
      "Sort option:",
      sortOption,
    );

    setIsLoading(true);
    setLoadingMessage(`Loading more anime for "${submittedQuery}"...`);
    setError(null);

    try {
      const resultPage = await fetchAnimePage({
        searchTerm: submittedQuery || null,
        currentPage: currentPage + 1,
        sort: sortOption,
      });

      if (requestId !== lastRequestId.current) {
        console.log("ignoring stale response for load more anime");
        return;
      }
      const animeResults = resultPage.media;

      setAnime((previousAnime) => {
        const knownIds = new Set(previousAnime.map((item) => item.id));
        const newAnime = animeResults.filter((item) => {
          if (knownIds.has(item.id)) {
            return false;
          }

          knownIds.add(item.id);
          return true;
        });

        return [...previousAnime, ...newAnime];
      });
      setCurrentPage(resultPage.pageInfo.currentPage);
      setHasNextPage(resultPage.pageInfo.hasNextPage);
    } catch (error) {
      if (requestId === lastRequestId.current) {
        console.error(
          `Failed to load more AniList results for "${submittedQuery}":`,
          error,
        );
        setError("Failed to load more anime. Please try again.");
      }
    } finally {
      if (requestId === lastRequestId.current) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    // Search results are sorted locally. Only fetch from AniList when showing
    // the unfiltered catalog (initial load, sort change, or cleared search).
    if (submittedQuery) {
      return;
    }

    const requestId = ++lastRequestId.current;

    async function loadMockAnime(mockAnime: AniListAnime[]) {
      setAnime(mockAnime);
      setCurrentPage(1);
      setHasNextPage(false);
      setDisplayedQuery("");
      setError(null);
      setIsLoading(false);
      setLoadingMessage("");
    }

    if (USE_MOCK_DATA) {
      loadMockAnime(mockAnime);
      return;
    }

    async function fetchInitialAnime() {
      setIsLoading(true);
      setLoadingMessage("Loading anime catalog...");
      setError(null);

      try {
        const resultPage = await fetchAnimePage({
          searchTerm: null,
          currentPage: 1,
          sort: sortOption,
        });

        if (requestId !== lastRequestId.current) {
          console.log("ignoring stale response for initial anime fetch");
          return;
        }

        setAnime(resultPage.media);
        setCurrentPage(resultPage.pageInfo.currentPage);
        setHasNextPage(resultPage.pageInfo.hasNextPage);
        setDisplayedQuery("");
      } catch (error) {
        if (requestId === lastRequestId.current) {
          console.error(
            `Failed to load the AniList catalog sorted by "${sortOption}":`,
            error,
          );
          setError("Failed to load anime. Please try again later.");
        }
      } finally {
        if (requestId === lastRequestId.current) {
          setIsLoading(false);
        }
      }
    }

    fetchInitialAnime();
  }, [sortOption, submittedQuery]);

  useEffect(() => {
    if (selectedAnime === null) {
      lastFocusedCard.current?.focus();
    }
  }, [selectedAnime]);

  useEffect(() => {
    if (!selectedAnime) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedAnime(null);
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

      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      if (focusableElements.length === 1) {
        event.preventDefault();
        focusableElements[0].focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAnime]);

  useEffect(() => {
    function handleScroll() {
      setShowBackToTop(window.scrollY > 400);
    }

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!selectedAnime) {
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedAnime]);

  function handleAnimeSelect(anime: AniListAnime, cardElement: HTMLElement) {
    lastFocusedCard.current = cardElement;
    setSelectedAnime(anime);
  }

  function handleSortOptionChange(option: AnimeSortOptions) {
    setSortOption(option);
    if (submittedQuery) {
      getAnime(submittedQuery, option, true);
    }
  }

  function handleFormSubmit(searchTerm: string) {
    setSubmittedQuery(searchTerm);
    setDisplayedQuery(searchTerm);
    getAnime(searchTerm);
  }

  function handleFormClear() {
    setQuery("");
    setSubmittedQuery("");
    setDisplayedQuery("");
  }

  function handleQueryChange(newQuery: string) {
    setQuery(newQuery);
  }

  async function handleAddToWatchlist(animeId: number) {
    const newEntry = await addAnimeToWatchlist(animeId);
    setWatchlistEntries((currentEntries) =>
      currentEntries.some((entry) => entry.anime_id === animeId)
        ? currentEntries
        : [...currentEntries, newEntry],
    );
    setWatchlistEntriesUserId(currentUser?.id ?? null);
    setWatchlistRefreshKey((currentKey) => currentKey + 1);
  }

  async function handleRemoveFromWatchlist(animeId: number) {
    await removeAnimeFromWatchlist(animeId);
    setWatchlistEntries((currentEntries) =>
      currentEntries.filter((entry) => entry.anime_id !== animeId),
    );
    setWatchlistEntriesUserId(currentUser?.id ?? null);
    setWatchlistRefreshKey((currentKey) => currentKey + 1);
  }

  const heroLeftAnime = sortedAnime[4];
  const heroRightEntry = watchlistPreview[0];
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
  const isWatchlistPreviewLoading =
    !USE_MOCK_DATA &&
    Boolean(signedInUserId) &&
    (watchlistPreviewLoading || watchlistPreviewUserId !== signedInUserId);

  return (
    <>
      <div className="app" inert={!!selectedAnime}>
        <header className="site-header">
          <a className="brand" href="#" aria-label="Boxime Home">
            <img className="brand-icon" src={boximeIcon} alt="Boxime Logo" />
            <span className="brand-text">Boxime</span>
          </a>

          <div className="header-center">
            {currentUser && !isCheckingSession ? (
              <span className="header-greeting">
                Hi, {currentUser.displayName}
              </span>
            ) : (
              <span className="header-greeting">Hi, Guest</span>
            )}

            <nav className="main-nav" aria-label="Main navigation">
              <Link className="nav-watchlist" to="/watchlist">
                My List
              </Link>
              <details className="account-menu">
                <summary>My Account</summary>
                <div className="account-menu-panel">
                  {isCheckingSession ? (
                    <span>Checking your account...</span>
                  ) : currentUser ? (
                    <>
                      <span>{currentUser.displayName}</span>
                      <span>{currentUser.email}</span>
                    </>
                  ) : (
                    <>
                      <span>Sign in to view your account.</span>
                      <Link to="/signup">Create account</Link>
                    </>
                  )}
                </div>
              </details>
              <a href="#about">About</a>
            </nav>
          </div>

          <div className="header-account-action">
            {isCheckingSession ? (
              <span className="sign-in">Checking your account...</span>
            ) : currentUser ? (
              <button
                type="button"
                className="log-out-button"
                onClick={() => void onLogout?.()}
              >
                Log out
              </button>
            ) : (
              <Link className="sign-in-button" to="/login">
                Sign in
              </Link>
            )}
          </div>
        </header>

        <figure className="hero-art hero-art-left">
          <div
            className="hero-art-container"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleAnimeSelect(
                  heroLeftAnime,
                  event.currentTarget as HTMLElement,
                );
              }
            }}
            onClick={(event) => {
              handleAnimeSelect(
                heroLeftAnime,
                event.currentTarget as HTMLElement,
              );
            }}
          >
            {heroLeftAnime ? (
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
              />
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
              query={query}
              isLoading={isLoading}
              onFormSubmit={handleFormSubmit}
              onFormClear={handleFormClear}
              onQueryChange={handleQueryChange}
            />

            <p className="search-hint">
              Start with a title you love. There’s always another story.
            </p>

            {error ? (
              <p className="error-message">{error}</p>
            ) : (
              <p
                className={`loading-message ${isLoading ? "visible" : "invisible"}`}
              >
                {isLoading ? loadingMessage : "loading anime..."}
              </p>
            )}
          </div>

          <div className="hero-stats-container">
            <aside className="hero-stats" aria-labelledby="hero-stats-title">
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
            </aside>
          </div>
        </section>

        <section className="catalog-section" id="featured">
          <div className="section-heading">
            <div>
              <p className="section-kicker">A FEW PLACES TO BEGIN</p>
              <h2>
                {displayedQuery
                  ? `Search results for "${displayedQuery}"`
                  : "Stories worth discovering"}
              </h2>
            </div>
            <span className="result-count">
              {filteredAnime.length}{" "}
              {filteredAnime.length === 1 ? "title" : "titles"}
            </span>
          </div>
          <div className="catalog-controls">
            <SortControl
              sortOption={sortOption}
              onSortChange={handleSortOptionChange}
            />

            <div className="catalog-extra-filters">
              <div className="extra-filters">
          
                <div role="group" aria-label="Anime formats" className="format-filters">

                  <label className="format-filter-label" htmlFor="series-filter">
                    Series
                    <input type="checkbox" className="format-checkbox series-filter" id="series-filter" value="TV" />
                  </label>

                  <label className="format-filter-label" htmlFor="movie-filter">
                    Movie
                    <input type="checkbox" className="format-checkbox movie-filter" id="movie-filter" value="MOVIE" />

                  </label>

                  <label className="format-filter-label" htmlFor="ova-filter">
                    OVA
                    <input type="checkbox" className="format-checkbox ova-filter" id="ova-filter" value="OVA" />

                  </label>

                  <label className="format-filter-label" htmlFor="ona-filter">
                    ONA
                    <input type="checkbox" className="format-checkbox ona-filter" id="ona-filter" value="ONA" />

                  </label>
                </div>

              
                  <button type="button" className="genre-filter-button"> 
                    <span>Genres</span>
                    <Icons name="genre-tag-icon" className="genre-tag-icon" />
                  </button>
              
              </div>

              {/* Apply filters */}
              <button type="button" className="filter-action-button">
                <Icons name="filter-icon" className="filter-icon" />
                <span>Filters</span>
              </button>
            </div>

            <div
              className="view-toggle"
              role="group"
              aria-label="Anime display mode"
            >
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
              >
                <Icons name="grid-icon" className="grid-icon" />
                Grid
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
              >
                <Icons name="list-icon" className="list-icon" />
                List
              </button>
            </div>
          </div>

          {filteredAnime.length > 0 ? (
            <>
              <div
                className={`anime-grid ${viewMode === "list" ? "list-view" : "grid-view"}`}
              >
                {sortedAnime.map((item) => (
                  <AnimeCard
                  viewMode={viewMode}
                    key={item.id}
                    anime={item}
                    isCheckingSession={isCheckingSession}
                    isReadOnly={USE_MOCK_DATA}
                    isSignedIn={currentUser !== null}
                    isInWatchlist={
                      watchlistEntriesUserId === currentUser?.id &&
                      watchlistEntries.some(
                        (entry) => entry.anime_id === item.id,
                      )
                    }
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

              {hasNextPage && (
                <button
                  type="button"
                  className="load-more-button"
                  onClick={loadMoreAnime}
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Load more anime"}
                </button>
              )}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-symbol">⌕</span>
              <h3>
                {displayedQuery ? "No titles found" : "No anime to display"}
              </h3>
              <p>
                {displayedQuery
                  ? `We couldn't find any anime for "${displayedQuery}". Try another title.`
                  : "Search for an anime title to get started."}
              </p>
              <button
                className="reset-button"
                onClick={() => {
                  setQuery("");
                  setSubmittedQuery("");
                  setDisplayedQuery("");
                }}
                type="button"
              >
                Show all titles
              </button>
            </div>
          )}
        </section>

        <figure className="hero-art hero-art-right">
          <div
            className="hero-art-container"
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleAnimeSelect(
                  heroLeftAnime,
                  event.currentTarget as HTMLElement,
                );
              }
            }}
            tabIndex={0}
            onClick={(event) => {
              if (heroRightEntry) {
                handleAnimeSelect(
                  heroRightEntry.anime,
                  event.currentTarget as HTMLElement,
                );
              }
            }}
          >
            {heroRightEntry && currentUser ? (
              <>
                <img
                  src={
                    heroRightEntry.anime.coverImage.extraLarge ||
                    heroRightEntry.anime.coverImage.large ||
                    undefined
                  }
                  alt=""
                />
                <figcaption>
                  <span className="anime-title-caption">
                    {heroRightEntry.anime.title.english ??
                      heroRightEntry.anime.title.romaji}
                  </span>
                  <span
                    className={`hero-art-status ${heroRightEntry.entry.status.toLowerCase()}`}
                  >
                    {heroRightEntry.entry.status}
                  </span>
                </figcaption>
              </>
            ) : (
              <div
                className="hero-art hero-art-right hero-art-empty"
                aria-hidden="true"
              />
            )}
          </div>
        </figure>

        <div className="side-notes-section">
          <aside
            className="side-panel notes-panel"
            aria-labelledby="notes-title"
          >
            <h2 id="notes-title">My Notes</h2>

            <ul className="side-notes-list">
              {mockNotes.map((note) => (
                <li key={note.id}>
                  <p>{note.text}</p>

                  <div className="side-notes-meta">
                    <span className="side-notes-anime-title">
                      {note.animeTitle}
                    </span>
                    <span className="side-notes-date">{note.date}</span>
                  </div>
                </li>
              ))}
            </ul>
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
                {watchlistPreview.length > 0 ? (
                  <ul
                    className="side-watchlist-list"
                    tabIndex={0}
                    aria-label="Your anime watchlist, ordered by most recently updated"
                  >
                    {watchlistPreview.map(({ entry, anime: item }) => (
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
            ) : isCheckingSession ? (
              <p className="side-panel-note">Checking your account...</p>
            ) : !currentUser ? (
              <p className="side-panel-note">
                <Link to="/login">Sign in</Link> to see your watchlist here.
              </p>
            ) : isWatchlistPreviewLoading ? (
              <p className="side-panel-note">Loading your watchlist...</p>
            ) : watchlistPreviewError ? (
              <p className="error-message">{watchlistPreviewError}</p>
            ) : watchlistPreview.length > 0 ? (
              <ul
                className="side-watchlist-list"
                tabIndex={0}
                aria-label="Your anime watchlist, ordered by most recently updated"
              >
                {watchlistPreview.map(({ entry, anime: item }) => (
                  <li key={entry.anime_id}>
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
                          : `Not yet airing`}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="side-panel-note">
                Your list is empty. Add anime from Discovery to start tracking.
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
            ↑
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
            <div className="footer-top-about">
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
          anime={selectedAnime}
          onClose={() => setSelectedAnime(null)}
          modalRef={modalRef}
          onAddToWatchlist={handleAddToWatchlist}
          isSignedIn={currentUser !== null}
          actions={
            USE_MOCK_DATA ? (
              <p className="side-panel-note">
                Demo watchlist data is read-only.
              </p>
            ) : undefined
          }
        />
      )}
    </>
  );
}
