async function readWatchlistResponse<T>(response: Response): Promise<T> {
  const responseText = await response.text();

  try {
    return JSON.parse(responseText) as T;
  } catch {
    const contentType = response.headers.get("content-type") ?? "unknown";
    throw new Error(
      `Expected JSON from the watchlist API, but received ${contentType} (HTTP ${response.status}). Check that the Express server is running on port 3000 and that its watchlist route is up to date.`,
    );
  }
}

export async function addAnimeToWatchlist(
  animeId: number,
): Promise<WatchlistEntry> {
  const response = await fetch("http://localhost:3000/api/watchlist", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ animeId }),
  });

  const result = await readWatchlistResponse<{
    entry?: WatchlistEntry;
    message?: string;
  }>(response);

  // If the entry already exists, return it so the UI can still reflect that state.
  if (response.status === 409) {
    const entries = await getWatchList();
    const existingEntry = entries.find((entry) => entry.anime_id === animeId);

    if (existingEntry) {
      return existingEntry;
    }

    throw new Error("Could not update your watchlist.");
  }

  if (!response.ok || !result.entry) {
    throw new Error(result.message ?? "Could not add anime to your list.");
  }

  return result.entry;
}

export async function removeAnimeFromWatchlist(animeId: number): Promise<void> {
  const response = await fetch(
    `http://localhost:3000/api/watchlist/${animeId}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  const result = await readWatchlistResponse<{ message?: string }>(response);

  if (!response.ok) {
    throw new Error(result.message ?? "Could not remove anime from your list.");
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

  const result = await readWatchlistResponse<{
    entry?: WatchlistEntry;
    message?: string;
  }>(response);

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
    const errorResult = await readWatchlistResponse<{ message?: string }>(response);
    throw new Error(errorResult.message ?? "Could not fetch watchlist.");
  }
  const result = await readWatchlistResponse<WatchlistResponse>(response);
  return result.entries;
}
