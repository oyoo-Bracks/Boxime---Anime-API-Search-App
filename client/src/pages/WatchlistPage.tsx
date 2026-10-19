import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchAnimeByIds } from "../api/anilist.ts";
import type { User } from "../api/auth.ts";
import { getWatchList, type WatchlistEntry } from "../api/watchlist.ts";
import type { AniListAnime } from "../types/anime.ts";
import "../styles/watchListPage.css";

type WatchlistPageProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
};

export function WatchlistPage({
  currentUser,
  isCheckingSession,
}: WatchlistPageProps) {
  const [entries, setEntries] = useState<WatchlistEntry[]>([]);
  const [animeWatchlist, setAnimeWatchlist] = useState<AniListAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const animeById = new Map(
    animeWatchlist.map((anime) => [anime.id, anime]),
  );

  return (
    <main className="watchlist-page">
      <h1>My Watchlist</h1>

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
                      <img
                        className="watchlist-poster"
                        src={anime.coverImage.large}
                        alt={`${anime.title.english ?? anime.title.romaji} poster`}
                      />
                      <div>
                        <h2>{anime.title.english ?? anime.title.romaji}</h2>
                        <p>Status: {entry.status}</p>
                        <p>Progress: {entry.progress}</p>
                      </div>
                    </article>
                  ) : (
                    <p>
                      Anime details unavailable (ID: {entry.anime_id}). Status: {entry.status};
                      progress: {entry.progress}.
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
    </main>
  );
}
