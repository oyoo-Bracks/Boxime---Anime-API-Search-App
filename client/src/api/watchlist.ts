import { readApiResponse } from "./readApiResponse";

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

type WatchlistEntryResponse = {
  entry?: WatchlistEntry;
  message?: string;
};

type ApiMessageResponse = {
  message?: string;
};

const WATCHLIST_API_URL = "/api/watchlist";

export async function addAnimeToWatchlist(
  animeId: number,
  idempotencyKey: string,
): Promise<WatchlistEntry> {
  const response = await fetch(WATCHLIST_API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ animeId }),
  });

  const result = await readApiResponse<WatchlistEntryResponse>(response);

  if (response.status === 409) {
    if (
      result.message ===
      "This Idempotency-Key has already been used for a different request."
    ) {
      throw new Error(result.message);
    }

    if (
      result.message ===
      "A request with this Idempotency-Key is still being processed."
    ) {
      throw new Error(result.message);
    }

    if (!result.message) {
      throw new Error("Could not update your watchlist.");
    }

    if (result.message === "Anime is already in your watchlist.") {
      const entries = await getWatchList();
      const existingEntry = entries.find((entry) => entry.anime_id === animeId);

      if (existingEntry) {
        return existingEntry;
      }
    }

    throw new Error(result.message);
  }

  if (!response.ok || !result.entry) {
    throw new Error(result.message ?? "Could not add anime to your list.");
  }

  return result.entry;
}

export async function removeAnimeFromWatchlist(animeId: number): Promise<void> {
  const response = await fetch(`${WATCHLIST_API_URL}/${animeId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await readApiResponse<ApiMessageResponse>(response);

  if (!response.ok) {
    throw new Error(result.message ?? "Could not remove anime from your list.");
  }
}

export async function editAnimeWatchlistEntry(
  animeId: number,
  status: WatchlistEntry["status"],
  progress: number,
): Promise<WatchlistEntry> {
  const response = await fetch(`${WATCHLIST_API_URL}/${animeId}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status, progress }),
  });

  const result = await readApiResponse<WatchlistEntryResponse>(response);

  if (!response.ok || !result.entry) {
    console.log("throwinf saving error");
    throw new Error(result.message ?? "Could not update your watchlist entry.");
  }

  return result.entry;
}

export async function getWatchList(): Promise<WatchlistEntry[]> {
  const response = await fetch(WATCHLIST_API_URL, {
    method: "GET",
    credentials: "include",
  });

  const result = await readApiResponse<WatchlistResponse>(response);

  if (!response.ok) {
    throw new Error(result.message ?? "Could not fetch watchlist.");
  }

  return result.entries;
}
