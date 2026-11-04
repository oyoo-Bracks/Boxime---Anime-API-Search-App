import { useEffect, useRef, useState } from "react";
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
import { AnimeEntryCard } from "../components/AnimeEntryCard.tsx";
import "../styles/animeEntryCard.css";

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
  const [watchingAnime, setWatchingAnime] = useState<AniListAnime[]>([]);
  const [completedAnime, setCompletedAnime] = useState<AniListAnime[]>([]);
  const [planningAnime, setPlanningAnime] = useState<AniListAnime[]>([]);
  const [pausedAnime, setPausedAnime] = useState<AniListAnime[]>([]);
  const [droppedAnime, setDroppedAnime] = useState<AniListAnime[]>([]);

  // Load the users watchlist on Load
  useEffect(() => {
    let isActive = true;

    async function loadWatchlist() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getWatchList();
        const animeIds = result.map((entry) => entry.anime_id);
        const animeDetails = await fetchAnimeByIds(animeIds);
        const watchingEntries = result.filter(
          (entry) => entry.status === "WATCHING",
        );
        const completedEntries = result.filter(
          (entry) => entry.status === "COMPLETED",
        );
        const planningEntries = result.filter(
          (entry) => entry.status === "PLANNING",
        );
        const pausedEntries = result.filter(
          (entry) => entry.status === "PAUSED",
        );
        const droppedEntries = result.filter(
          (entry) => entry.status === "DROPPED",
        );

        if (isActive) {
          setEntries(result);
          setAnimeWatchlist(animeDetails);
          setWatchingAnime(
            animeDetails.filter((anime) =>
              watchingEntries.some((entry) => entry.anime_id === anime.id),
            ),
          );
          setCompletedAnime(
            animeDetails.filter((anime) =>
              completedEntries.some((entry) => entry.anime_id === anime.id),
            ),
          );
          setPlanningAnime(
            animeDetails.filter((anime) =>
              planningEntries.some((entry) => entry.anime_id === anime.id),
            ),
          );
          setPausedAnime(
            animeDetails.filter((anime) =>
              pausedEntries.some((entry) => entry.anime_id === anime.id),
            ),
          );
          setDroppedAnime(
            animeDetails.filter((anime) =>
              droppedEntries.some((entry) => entry.anime_id === anime.id),
            ),
          );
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

  //modal focus trap and escape key handling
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

  function handleAnimeSelected(animeId: number) {
    lastFocusedEntry.current = document.activeElement as HTMLButtonElement;
    setSelectedAnimeId(animeId);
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
          <p>Checking your account...</p>
        ) : !currentUser ? (
          <p>You need to be logged in to view your watchlist.</p>
        ) : (
          <>
            <section className="watchlist-list-section watching-section">
              <h3 className="list-header">Watching</h3>

              {isLoading ? (
                <p>Loading your watchlist...</p>
              ) : error ? (
                <p className="error" role="alert">
                  {error}
                </p>
              ) : watchingAnime.length === 0 ? (
                <p>Empty List</p>
              ) : (
                <ul className="watchlist">
                  {watchingAnime.map((anime) => (
                    <li key={anime.id}>
                      <AnimeEntryCard
                        anime={anime}
                        entry={
                          entries.find((entry) => entry.anime_id === anime.id)!
                        }
                        onSelected={() => handleAnimeSelected(anime.id)}
                      ></AnimeEntryCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="watchlist-list-section planning-section">
              <h3 className="list-header">Planning</h3>

              {isLoading ? (
                <p>Loading your watchlist...</p>
              ) : error ? (
                <p className="error" role="alert">
                  {error}
                </p>
              ) : planningAnime.length === 0 ? (
                <p>Empty List</p>
              ) : (
                <ul className="watchlist">
                  {planningAnime.map((anime) => (
                    <li key={anime.id}>
                      <AnimeEntryCard
                        anime={anime}
                        entry={
                          entries.find((entry) => entry.anime_id === anime.id)!
                        }
                        onSelected={() => handleAnimeSelected(anime.id)}
                      ></AnimeEntryCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="watchlist-list-section completed-section">
              <h3 className="list-header">Completed</h3>

              {isLoading ? (
                <p>Loading your watchlist...</p>
              ) : error ? (
                <p className="error" role="alert">
                  {error}
                </p>
              ) : completedAnime.length === 0 ? (
                <p>Empty List</p>
              ) : (
                <ul className="watchlist">
                  {completedAnime.map((anime) => (
                    <li key={anime.id}>
                      <AnimeEntryCard
                        anime={anime}
                        entry={
                          entries.find((entry) => entry.anime_id === anime.id)!
                        }
                        onSelected={() => handleAnimeSelected(anime.id)}
                      ></AnimeEntryCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="watchlist-list-section paused-section">
              <h3 className="list-header">Paused</h3>

              {isLoading ? (
                <p>Loading your watchlist...</p>
              ) : error ? (
                <p className="error" role="alert">
                  {error}
                </p>
              ) : pausedAnime.length === 0 ? (
                <p>Empty List</p>
              ) : (
                <ul className="watchlist">
                  {pausedAnime.map((anime) => (
                    <li key={anime.id}>
                      <AnimeEntryCard
                        anime={anime}
                        entry={
                          entries.find((entry) => entry.anime_id === anime.id)!
                        }
                        onSelected={() => handleAnimeSelected(anime.id)}
                      ></AnimeEntryCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="watchlist-list-section dropped-section">
              <h3 className="list-header">Dropped</h3>
              {isLoading ? (
                <p>Loading your watchlist...</p>
              ) : error ? (
                <p className="error" role="alert">
                  {error}
                </p>
              ) : droppedAnime.length === 0 ? (
                <p>Empty List</p>
              ) : (
                <ul className="watchlist">
                  {droppedAnime.map((anime) => (
                    <li key={anime.id}>
                      <AnimeEntryCard
                        anime={anime}
                        entry={
                          entries.find((entry) => entry.anime_id === anime.id)!
                        }
                        onSelected={() => handleAnimeSelected(anime.id)}
                      ></AnimeEntryCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {/* Render the AnimeModal if an anime is selected */}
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
