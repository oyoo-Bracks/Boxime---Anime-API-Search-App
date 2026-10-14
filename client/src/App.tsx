import { useState, useRef, useEffect } from "react";
import "./App.css";
import type { AniListAnime, AniListResponse } from "./types/anime.ts";
import { searchAnime } from "./api/anilist.ts";
import { AnimeModal } from "./components/AnimeModal.tsx";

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
  const [sortBy, setSortBy] = useState("score");
  const lastFocusedCard = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const filteredAnime = anime.filter((item) => {
    const title = item.title.english ?? item.title.romaji;
    return title.toLowerCase().includes(submittedQuery.toLowerCase());
  });

  const sortedAnime = filteredAnime.toSorted((a, b) => {
    if (sortBy === "score") {
      return (b.averageScore ?? 0) - (a.averageScore ?? 0);
    }

    if (sortBy === "year") {
      return (b.seasonYear ?? 0) - (a.seasonYear ?? 0);
    }

    if (sortBy === "title") {
      const titleA = a.title.english ?? a.title.romaji;
      const titleB = b.title.english ?? b.title.romaji;

      return titleA.localeCompare(titleB);
    }

    return 0;
  });

  async function getAnime(searchTerm: string) {
    setIsLoading(true);
    setError(null);
    try {
      const result: AniListResponse = await searchAnime(searchTerm);
      if (result.errors || !result.data) {
        throw new Error("Anilist returned a GraphQL error.");
      }
      const page = result.data.Page;
      const animeResults = page.media;
      setAnime(animeResults);
      setCurrentPage(page.pageInfo.currentPage);
      setHasNextPage(page.pageInfo.hasNextPage);
      setDisplayedQuery(searchTerm);
    } catch {
      setError("Failed to fetch anime data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  async function getTopRatedAnime() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          variables: { page: 1 },
          query: `
          query ($page: Int) {
            Page(page: $page, perPage: 50) {

              pageInfo {
                hasNextPage
                currentPage
              }

              media(type: ANIME, sort: SCORE_DESC) {
              
                id
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                  extraLarge
                }
                seasonYear
                averageScore
                genres
                description(asHtml: false)
              }
            }
          }
        `,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const result: AniListResponse = await response.json();

      if (result.errors || !result.data) {
        throw new Error("AniList returned an error.");
      }

      setAnime(result.data.Page.media);
      setCurrentPage(result.data.Page.pageInfo.currentPage);
      setHasNextPage(result.data.Page.pageInfo.hasNextPage);
      setDisplayedQuery("");
    } catch {
      setError("Failed to load anime. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadMoreAnime() {
    if (!hasNextPage || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const nextPage = currentPage + 1;

      if (submittedQuery) {
        const result = await searchAnime(submittedQuery, nextPage);

        if (result.errors || !result.data) {
          throw new Error("AniList returned an error.");
        }

        const page = result.data.Page;
        setAnime((previousAnime) => [...previousAnime, ...page.media]);
        setCurrentPage(page.pageInfo.currentPage);
        setHasNextPage(page.pageInfo.hasNextPage);
        return;
      }

      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
          query ($page: Int) {
            Page(page: $page, perPage: 50) {
              pageInfo {
                hasNextPage
                currentPage
              }
              media(type: ANIME, sort: SCORE_DESC) {
                id
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                  extraLarge
                }
                seasonYear
                averageScore
                genres
                description(asHtml: false)
              }
            }
          }
        `,
          variables: {
            page: nextPage,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const result: AniListResponse = await response.json();

      if (result.errors || !result.data) {
        throw new Error("AniList returned an error.");
      }

      setAnime((previousAnime) => [
        ...previousAnime,
        ...result.data!.Page.media,
      ]);
      setCurrentPage(result.data.Page.pageInfo.currentPage);
      setHasNextPage(result.data.Page.pageInfo.hasNextPage);
    } catch {
      setError("Failed to load more anime. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    async function loadAnime() {
      await getTopRatedAnime();
    }
    loadAnime();
  }, []);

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

            <form
              className="search-form"
              onSubmit={(event) => {
                event.preventDefault();
                const searchTerm = query.trim();

                if (!searchTerm || isLoading) {
                  return;
                }

                setSubmittedQuery(searchTerm);
                setDisplayedQuery(searchTerm);
                getAnime(searchTerm);
              }}
              role="search"
            >
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search anime by title..."
                aria-label="Search anime by title"
              />
              {query && (
                <button
                  className="clear-search"
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSubmittedQuery("");
                    setDisplayedQuery("");
                    getTopRatedAnime();
                  }}
                  aria-label="Clear search"
                >
                  x
                </button>
              )}
              <button
                className="search-button"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "Searching..." : "Search"}
              </button>
            </form>

            {error && <p className="error-message">{error}</p>}

            {isLoading && (
              <p className="loading-message">
                Searching for "{submittedQuery}"...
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
            <span className="result-count">
              {filteredAnime.length}{" "}
              {filteredAnime.length === 1 ? "title" : "titles"}
            </span>
          </div>
          <div className="sort-control">
            <label htmlFor="anime-sort">Sort by:</label>

            <select
              id="anime-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="score">Highest score</option>
              <option value="year">Newest first</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>

          {filteredAnime.length > 0 ? (
            <>
              <div className="anime-grid">
                {sortedAnime.map((item) => (
                  <article
                    className="anime-card"
                    key={item.id}
                    onClick={(event) => {
                      lastFocusedCard.current = event.currentTarget;
                      setSelectedAnime(item);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setSelectedAnime(item);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View details for ${item.title.english ?? item.title.romaji}`}
                  >
                    <div className="anime-poster">
                      <img
                        src={item.coverImage.large}
                        alt={`Cover of ${item.title.english ?? item.title.romaji}`}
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
                      <h3>{item.title.english ?? item.title.romaji}</h3>

                      <div className="anime-meta">
                        <span>{item.seasonYear ?? "Year unknown"}</span>

                        <span>
                          {item.averageScore !== null
                            ? `★ ${(item.averageScore / 10).toFixed(1)}`
                            : "No score"}
                        </span>
                      </div>

                      <div className="anime-genres">
                        {item.genres.slice(0, 2).join(" · ")}
                      </div>
                    </div>
                  </article>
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
                onClick={() => setQuery("")}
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
                behavior: "smooth",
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
          onClose={() => setSelectedAnime(null)}
          modalRef={modalRef}
        />
      )}
    </div>
  );
}

export default App;
