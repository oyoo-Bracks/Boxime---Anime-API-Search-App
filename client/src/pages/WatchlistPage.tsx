import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { fetchAnimeByIds } from "../api/anilist.ts";
import type { User } from "../api/auth.ts";
import { AnimeModal } from "../components/AnimeModal.tsx";
import {
  getWatchList,
  type WatchlistEntry,
  editAnimeWatchlistEntry,
} from "../api/watchlist.ts";
import type { AniListAnime } from "../types/anime.ts";
import "../styles/watchListPage.css";
import "../styles/discoveryPage.css"; //styling for the site-header and site-footer, currently declared in discoveryPage.css
import { BoximeHeader } from "../components/BoximeHeader.tsx";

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
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [animeWatchlist, setAnimeWatchlist] = useState<AniListAnime[]>([]);
  const [selectedAnimeId, setSelectedAnimeId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedEntry = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadWatchlist() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getWatchList();
        const animeIds = result.map((entry) => entry.anime_id);
        const animeDetails = await fetchAnimeByIds(animeIds);

        if (isActive) {
          setEntries(result);
          setAnimeWatchlist(animeDetails);
        }
      } catch (error) {
        if (isActive) {
          setError(
            error instanceof Error
              ? error.message
              : "Could not load your watchlist.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    if (currentUser?.id) {
      void loadWatchlist();
    }

    return () => {
      isActive = false;
    };
  }, [currentUser?.id]);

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

  async function editWatchlistEntry(
    animeId: number,
    status: WatchlistEntry["status"],
    progress: number,
  ) {
    try {
      const updatedEntry = await editAnimeWatchlistEntry(
        animeId,
        status,
        progress,
      );
      setUpdateError(null);
      setEntries((currentEntries) =>
        currentEntries.map((entry) =>
          entry.anime_id === updatedEntry.anime_id ? updatedEntry : entry,
        ),
      );
    } catch (error) {
      console.error("Error editing watchlist entry:", error);
      setUpdateError(
        error instanceof Error
          ? error.message
          : "Could not update the watchlist entry.",
      );
    }
  }

  const animeById = new Map(animeWatchlist.map((anime) => [anime.id, anime]));
  const selectedAnime = animeById.get(selectedAnimeId ?? -1) ?? null;
  const selectedEntry = entries.find(
    (entry) => entry.anime_id === selectedAnimeId,
  );

  return (
    <main className="watchlist-page">
      <BoximeHeader
        currentUser={currentUser}
        isCheckingSession={isCheckingSession}
        onLogout={onLogout}
      />

      <div className="watchlist-controller">Controller Here</div>

      <div className="watchlist-main-content">

        {isCheckingSession ? (
          <p>Checking session...</p>
        ) : currentUser ? (
          isLoading ? (
            <p>Loading your watchlist...</p>
          ) : error ? (
            <p className="error">{error}</p>
          ) : entries.length === 0 ? (
            <p>Your watchlist is empty.</p>
          ) : (
            <ul className="watchlist">
              {entries.map((entry) => {
                const anime = animeById.get(entry.anime_id);

                return (
                  <li key={entry.anime_id}>
                    {anime ? (
                      <article className="watchlist-entry">
                        <button
                          className="watchlist-entry-open"
                          type="button"
                          onClick={(event) => {
                            lastFocusedEntry.current = event.currentTarget;
                            setSelectedAnimeId(entry.anime_id);
                          }}
                        >
                          <img
                            className="watchlist-poster"
                            src={
                              anime.coverImage.large
                                ? anime.coverImage.large
                                : undefined
                            }
                            alt=""
                          />
                          <span className="watchlist-entry-summary">
                            <span className="watchlist-entry-title">
                              {anime.title.english ?? anime.title.romaji}
                            </span>
                            <span>{entry.status}</span>
                            <span>
                              Episodes watched: {entry.progress}
                              {anime.episodes !== null
                                ? ` / ${anime.episodes}`
                                : ""}
                            </span>
                          </span>
                        </button>
                      </article>
                    ) : (
                      <p>
                        Anime details unavailable (ID: {entry.anime_id}).
                        Status: {entry.status}; progress: {entry.progress}.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <p>Please sign in to view your watchlist.</p>
        )}

        <Link to="/">Back to discovery</Link>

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
                      void editWatchlistEntry(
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

                                void editWatchlistEntry(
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
                An anime tracking and community app to organize your watchlist,
                record reviews, and share your anime journey.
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
            Independent fan project. Anime artwork and related rights belong to
            their respective owners.
          </span>
        </section>
      </footer>
    </main>
  );
}
