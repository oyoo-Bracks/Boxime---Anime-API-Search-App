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

export async function editAnimeWatchlistEntry(
  animeId: number,
  status: WatchlistEntry["status"],
  progress: number,
): Promise<WatchlistEntry> {
  const response = await fetch(
    `http://localhost:3000/api/watchlist/${animeId}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status, progress }),
    },
  );

  const result: { entry?: WatchlistEntry; message?: string } =
    await response.json();

  if (!response.ok || !result.entry) {
    throw new Error(result.message ?? "Could not update your watchlist entry.");
  }

  return result.entry;
}

export type WatchlistEntry = {
  anime_id: number;
  status: "PLANNING" | "WATCHING" | "COMPLETED" | "PAUSED" | "DROPPED";
  progress: number;
  added_at: string;
  updated_at: string;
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
