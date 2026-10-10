
import { useState } from 'react'
import './App.css'

type Anime = {
  id: number
  title: string
  description: string
  year: number
  genres: string[]
  accent: string
}

const featuredAnime: Anime[] = [
  {
    id: 1,
    title: 'Frieren: Beyond Journey’s End',
    description: 'An elf mage reflects on friendship, time, and the meaning of a journey.',
    year: 2023,
    genres: ['Fantasy', 'Adventure'],
    accent: 'frieren',
  },
  {
    id: 2,
    title: 'Solo Leveling',
    description: 'A hunter rises from the weakest rank to face a dangerous new world.',
    year: 2024,
    genres: ['Action', 'Fantasy'],
    accent: 'solo',
  },
  {
    id: 3,
    title: 'Violet Evergarden',
    description: 'A former soldier discovers human emotions through the letters she writes.',
    year: 2018,
    genres: ['Drama', 'Fantasy'],
    accent: 'violet',
  },
  {
    id: 4,
    title: 'The Apothecary Diaries',
    description: 'A curious apothecary solves mysteries inside the imperial palace.',
    year: 2023,
    genres: ['Mystery', 'Drama'],
    accent: 'apothecary',
  },
]

function App() {
  const [query, setQuery] = useState('')

  const filteredAnime = featuredAnime.filter((anime) =>
    anime.title.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <div className="app">
      <header className="site-header">
        <a className="brand" href="#" aria-label="Boxime Home">
          <span className="brand-mark">B</span>
          <span>Box<span className="brand-light">ime</span></span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#discover">Discover</a>
          <a href="#featured">Explore</a>
          <a href="#about">About</a>
        </nav>

        <a className="sign-in" href="#about">Your journey starts here ↗</a>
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
              Discover anime, explore new worlds, and start keeping track
              of the stories that stay with you.
            </p>

            <form
              className="search-form"
              onSubmit={(event) => event.preventDefault()}
              role="search"
            >
              <span className="search-icon" aria-hidden="true">⌕</span>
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
                  onClick={() => setQuery('')}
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
              <h2>{query ? 'Search results' : 'Stories worth discovering'}</h2>
            </div>
            <span className="result-count">
              {filteredAnime.length} {filteredAnime.length === 1 ? 'title' : 'titles'}
            </span>
          </div>

          {filteredAnime.length > 0 ? (
            <div className="anime-grid">
              {filteredAnime.map((anime) => (
                <article className="anime-card" key={anime.id}>
                  <div className={`anime-poster poster-${anime.accent}`}>
                    <span className="poster-index">
                      {String(anime.id).padStart(2, '0')}
                    </span>
                    <span className="poster-symbol" aria-hidden="true">
                      {anime.id === 1 && '✳'}
                      {anime.id === 2 && '◈'}
                      {anime.id === 3 && '❋'}
                      {anime.id === 4 && '❀'}
                    </span>
                    <span className="poster-caption">A STORY AWAITS</span>
                  </div>

                  <div className="anime-details">
                    <div className="anime-meta">
                      <span>{anime.year}</span>
                      <span className="meta-dot">·</span>
                      <span>{anime.genres.join(' | ')}</span>
                    </div>
                    <h3>{anime.title}</h3>
                    <p>{anime.description}</p>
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
                onClick={() => setQuery('')}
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
  )
}

export default App