import { useState, useRef, useEffect, useCallback } from "react";
import { fetchAnimePage } from "./api/anilist";
import AnimeCard from "./components/AnimeCard";
import AnimeModal from "./components/AnimeModal";
import SearchForm from "./components/SearchForm";
import SortControl from "./components/SortControl";
import type { AniListAnime, AnimeSort } from "./types/anime";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [displayedQuery, setDisplayedQuery] = useState("");
  const [anime, setAnime] = useState<AniListAnime[]>([]);
  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [sortBy, setSortBy] = useState<AnimeSort>("score");
  const [activeApiSearchTerm, setActiveApiSearchTerm] = useState<string | null>(
    null,
  );
  const activeApiSearchTermRef = useRef<string | null>(null);
  const lastFocusedCard = useRef<HTMLElement | null>(null);
  const closeAnimeModal = useCallback(() => setSelectedAnime(null), []);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const latestRequestId = useRef(0);
  const [loadingMessage, setLoadingMessage] = useState("");

  const sortedAnime = anime.toSorted((a, b) => {
    if (sortBy === "score") {
      return (b.averageScore ?? 0) - (a.averageScore ?? 0);
    }

    if (sortBy === "year") {
      const yearA = a.seasonYear ?? a.startDate?.year ?? 0;
      const yearB = b.seasonYear ?? b.startDate?.year ?? 0;

      return yearB - yearA;
    }

    if (sortBy === "title") {
      const titleA = a.title.english ?? a.title.romaji;
      const titleB = b.title.english ?? b.title.romaji;

      return titleA.localeCompare(titleB);
    }

    return 0;
  });

  const getAnime = useCallback(async (searchTerm: string) => {
    setLoadingMessage(`Searching for "${searchTerm}"...`);
    const requestId = ++latestRequestId.current;
    activeApiSearchTermRef.current = searchTerm;
    setActiveApiSearchTerm(searchTerm);
    setCurrentPage(1);
    setHasNextPage(false);
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchAnimePage(1, sortBy, searchTerm);
      if (requestId !== latestRequestId.current) {
        return;
      }
      setAnime(result.media);
      setCurrentPage(result.pageInfo.currentPage);
      setHasNextPage(result.pageInfo.hasNextPage);
      setDisplayedQuery(searchTerm);
    } catch {
      if (requestId === latestRequestId.current) {
        setError("Failed to fetch anime data. Please try again later.");
      }
    } finally {
      if (requestId === latestRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [sortBy]);

  const getTopRatedAnime = useCallback(async () => {
    const requestId = ++latestRequestId.current;
    activeApiSearchTermRef.current = null;
    setActiveApiSearchTerm(null);
    setLoadingMessage("Loading Anime...");
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchAnimePage(1, sortBy);
      if (requestId !== latestRequestId.current) {
        return;
      }

      console.log(
        result.media.slice(0, 10).map((item) => ({
          title: item.title.english ?? item.title.romaji,
          seasonYear: item.seasonYear,
          seasonStartDate: item.startDate,
        })),
      );

      setAnime(result.media);
      setCurrentPage(result.pageInfo.currentPage);
      setHasNextPage(result.pageInfo.hasNextPage);
      setDisplayedQuery("");
    } catch {
      if (requestId === latestRequestId.current) {
        setError("Failed to load anime. Please try again later.");
      }
    } finally {
      if (requestId === latestRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [sortBy]);

  async function loadMoreAnime() {
    setLoadingMessage("Loading more anime...");
    if (!hasNextPage || isLoading) {
      return;
    }
    const requestId = ++latestRequestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const nextPage = currentPage + 1;

      const result = await fetchAnimePage(
        nextPage,
        sortBy,
        activeApiSearchTerm,
      );
      if (requestId !== latestRequestId.current) {
        return;
      }

      setAnime((previousAnime) => {
        const existingIds = new Set(previousAnime.map((item) => item.id));

        const newAnime = result.media.filter(
          (item) => !existingIds.has(item.id),
        );

        return [...previousAnime, ...newAnime];
      });
      setCurrentPage(result.pageInfo.currentPage);
      setHasNextPage(result.pageInfo.hasNextPage);
    } catch {
      if (requestId === latestRequestId.current) {
        setError("Failed to load more anime. Please try again.");
      }
    } finally {
      if (requestId === latestRequestId.current) {
        setIsLoading(false);
      }
    }
  }

  useEffect(() => {
    const searchTerm = activeApiSearchTermRef.current;

    if (searchTerm) {
      void getAnime(searchTerm);
    } else {
      void getTopRatedAnime();
    }
  }, [sortBy, getAnime, getTopRatedAnime]);

  useEffect(() => {
    if (selectedAnime === null) {
      lastFocusedCard.current?.focus();
    }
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

  const filteredAnime = sortedAnime.filter((item) => {
    const title = item.title.english ?? item.title.romaji;
    return title.toLowerCase().includes(submittedQuery.toLowerCase());
  });

  return (
    <div className="app">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Boxime Home">
          <span className="brand-mark">B</span>
          <span>
            Box<span className="brand-light">ime</span>
          </span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#discover">
            Discover
          </a>
          <a href="#featured">Explore</a>
          <a href="#about">About</a>
        </nav>

        <a className="sign-in" href="#about">
          Your journey starts here ↗
        </a>
      </header>

      <main>
        <section className="hero" id="discover">
          <div className="hero-content">
            <p className="eyebrow">
              <span className="status-dot" />
              YOUR NEXT FAVORITE STORY AWAITS
            </p>

            <h1>
              Find your next
              <br />
              <span>world to fall into.</span>
            </h1>

            <p className="hero-description">
              Discover anime, explore new worlds, and start keeping track of the
              stories that stay with you.
            </p>

            <SearchForm
              query={query}
              isLoading={isLoading}
              onQueryChange={(nextQuery) => {
                setQuery(nextQuery);
                if (nextQuery === "") {
                  setSubmittedQuery("");
                  setDisplayedQuery("");
                  getTopRatedAnime();
                }
              }}
              onSubmit={(event) => {
                event.preventDefault();
                const searchTerm = query.trim();

                if (!searchTerm || isLoading) {
                  return;
                }

                const localResults = anime.filter((item) => {
                  const title = item.title.english ?? item.title.romaji;
                  return title.toLowerCase().includes(searchTerm.toLowerCase());
                });

                setSubmittedQuery(searchTerm);
                setDisplayedQuery(searchTerm);

                if (localResults.length === 0) {
                  getAnime(searchTerm);
                }
              }}
              onClear={() => {
                setQuery("");
                setSubmittedQuery("");
                setDisplayedQuery("");
                getTopRatedAnime();
              }}
            />

            {error && <p className="error-message">{error}</p>}

            {isLoading && (
              <p className="loading-message">
                {loadingMessage || "Loading..."}
              </p>
            )}

            <p className="search-hint">
              Start with a title you love. There’s always another story.
            </p>
          </div>

          <div className="hero-decoration" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit-center">✳</div>
            <span className="orbit-label label-top">DISCOVER</span>
            <span className="orbit-label label-bottom">YOUR NEXT CHAPTER</span>
          </div>
        </section>

        <section className="catalog-section" id="featured">
          <div className="section-heading">
            <div>
              <p className="section-kicker">A FEW PLACES TO BEGIN</p>
              <h2>
                {displayedQuery
                  ? "Search results"
                  : "Stories worth discovering"}
              </h2>
            </div>
            <span className="result-count" aria-live="polite">
              {filteredAnime.length}{" "}
              {filteredAnime.length === 1 ? "title" : "titles"}
            </span>
          </div>
          <SortControl
            sortBy={sortBy}
            onSortChange={(nextSort) => {
              setSortBy(nextSort);
              setCurrentPage(1);
              setHasNextPage(false);
            }}
          />

          {filteredAnime.length > 0 ? (
            <>
              <div className="anime-grid">
                {filteredAnime.map((item) => (
                  <AnimeCard
                    key={item.id}
                    anime={item}
                    onSelect={(selectedAnime, card) => {
                      lastFocusedCard.current = card;
                      setSelectedAnime(selectedAnime);
                    }}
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
                  {isLoading ? loadingMessage : "Load more"}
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
                  getTopRatedAnime();
                }}
                type="button"
              >
                Show all titles
              </button>
            </div>
          )}
        </section>

        {showBackToTop && (
          <button
            className="back-to-top"
            onClick={() => {
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                  .matches
                  ? "instant"
                  : "smooth",
              });
            }}
            aria-label="Back to top"
          >
            ↑
          </button>
        )}

        <section className="about-section" id="about">
          <span className="about-symbol">✳</span>
          <p>A home for the stories you watch, love, and remember.</p>
        </section>
      </main>

      <footer className="site-footer">
        <span>BOXIME</span>
        <span>Made for the stories that stay with you.</span>
      </footer>
      {selectedAnime && (
        <AnimeModal
          anime={selectedAnime}
          onClose={closeAnimeModal}
        />
      )}
    </div>
  );
}

export default App;
