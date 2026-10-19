export async function addAnimeToWatchlist(animeId: number): Promise<void> {
  const response = await fetch("http://localhost:3000/api/watchlist", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ animeId }),
  });

  const result: { message?: string } = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? "Could not add anime to your list.");
  }
}

export type WatchlistEntry = {
  anime_id: number;
  status: "PLANNING" | "WATCHING" | "COMPLETED" | "PAUSED" | "DROPPED";
  progress: number;
  added_at: string;
};

type WatchlistResponse = {
  entries: WatchlistEntry[];
  message?: string;
};

export async function getWatchList() {
  const response = await fetch("http://localhost:3000/api/watchlist", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const errorResult: { message?: string } = await response.json();
    throw new Error(errorResult.message ?? "Could not fetch watchlist.");
  }
  const result: WatchlistResponse = await response.json();
  return result.entries;
}
