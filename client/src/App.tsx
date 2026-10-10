import { useState, useEffect } from "react";
import "./App.css";

type AniListAnime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string;
  };
};

function App() {
  const [query, setQuery] = useState("");
  const [anime, setAnime] = useState<AniListAnime[]>([]);

  async function getAnime() {
    const response = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: `
          query {
            Page(perPage: 10) {
              media(search: "Frieren", type: ANIME) {
                id
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                }
              }
            }
          }
        `,
      }),
    });

    const result = await response.json();
    const animeResults = result.data.Page.media;
    setAnime(animeResults);
  }

  useEffect(() => {
    async function loadAnime() {
      await getAnime();
    }
    loadAnime();
  }, []);

  const filteredAnime = anime.filter((item) =>
    (item.title.english ?? item.title.romaji)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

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
              onSubmit={(event) => event.preventDefault()}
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
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  x
                </button>
              )}
              <button className="search-button" type="submit">
                Search
              </button>
            </form>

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
              <h2>{query ? "Search results" : "Stories worth discovering"}</h2>
            </div>
            <span className="result-count">
              {filteredAnime.length}{" "}
              {filteredAnime.length === 1 ? "title" : "titles"}
            </span>
          </div>

          {filteredAnime.length > 0 ? (
            <div className="anime-grid">
              {filteredAnime.map((item) => (
                <article className="anime-card" key={item.id}>
                  <div className="anime-poster">
                    <img
                      src={item.coverImage.large}
                      alt={`Cover of ${item.title.english ?? item.title.romaji}`}
                    />
                  </div>

                  <div className="anime-details">
                    <h3>{item.title.english ?? item.title.romaji}</h3>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-symbol">⌕</span>
              <h3>No titles found</h3>
              <p>Try a different anime title.</p>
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
    </div>
  );
}

export default App;
