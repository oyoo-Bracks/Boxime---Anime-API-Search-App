import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import "./App.css";

type AniListAnime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string;
    extraLarge: string;
  };
  seasonYear: number | null;
  averageScore: number | null;
  genres: string[];
  description: string | null;
};

type AniListResponse = {
  data?: {
    Page: {
      pageInfo: {
        hasNextPage: boolean;
        currentPage: number;
      };
      media: AniListAnime[];
    };
  };
  errors?: {
    message: string;
  }[];
};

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

  async function getAnime(searchTerm: string) {
    setIsLoading(true);
    try {
      const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          query: `
          query ($searchTerm: String) {
            Page(perPage: 10) {
              media(search: $searchTerm, type: ANIME) {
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
            searchTerm,
          },
        }),
      });

      if (!response.ok) {
        throw new Error(
          `HTTP error: ${response.status} ${response.statusText}`,
        );
      }

      const result: AniListResponse = await response.json();
      if (result.errors || !result.data) {
        throw new Error("Anilist returned a GraphQL error.");
      }
      const animeResults = result.data.Page.media;
      setAnime(animeResults);
      setCurrentPage(1);
      setHasNextPage(false);
      setDisplayedQuery(searchTerm);
    } catch {
      setError("Failed to fetch anime data. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  }

  async function getPopularAnime() {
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

              media(type: ANIME, sort: POPULARITY_DESC) {
              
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
              media(type: ANIME, sort: POPULARITY_DESC) {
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
      await getPopularAnime();
    }
    loadAnime();
  }, []);

  const filteredAnime = anime.filter((item) => {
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

            <form
              className="search-form"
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
                    getPopularAnime();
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

          {filteredAnime.length > 0 ? (
            <>
              <div className="anime-grid">
                {filteredAnime.map((item) => (
                  <article
                    className="anime-card"
                    key={item.id}
                    onClick={() => setSelectedAnime(item)}
                  >
                    <div className="anime-poster">
                      <img
                        src={item.coverImage.large}
                        alt={`Cover of ${item.title.english ?? item.title.romaji}`}
                      />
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
        <div className="anime-modal-overlay">
          <div className="anime-modal">
            <button
              className="modal-close"
              type="button"
              onClick={() => setSelectedAnime(null)}
              aria-label="Close anime details"
            >
              &times;
            </button>

            <img
              className="modal-poster"
              src={
                selectedAnime.coverImage.extraLarge
                  ? selectedAnime.coverImage.extraLarge
                  : selectedAnime.coverImage.large
              }
              alt={`Cover of ${
                selectedAnime.title.english ?? selectedAnime.title.romaji
              }`}
              onLoad={(event) => {
                console.log("Loaded image URL:", event.currentTarget.src);
                console.log("Image dimensions:", {
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                });
                console.log("large: ", selectedAnime.coverImage.large);
                console.log(
                  "extraLarge: ",
                  selectedAnime.coverImage.extraLarge,
                );
              }}
              onError={(event) => {
                console.log("Image failed to load:", event.currentTarget.src);
              }}
            />

            <div className="modal-details">
              <h2>
                {selectedAnime.title.english ?? selectedAnime.title.romaji}
              </h2>

              <p>
                {selectedAnime.seasonYear ?? "Year unknown"}
                {" · "}
                {selectedAnime.averageScore !== null
                  ? `★ ${(selectedAnime.averageScore / 10).toFixed(1)}`
                  : "No score"}
              </p>

              <div className="anime-genres">
                {selectedAnime.genres.join(" · ")}
              </div>
              <div className="modal-description">
                {selectedAnime.description ? (
                  <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                    {selectedAnime.description}
                  </ReactMarkdown>
                ) : (
                  <p>No synopsis available.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
