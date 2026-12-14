import { readApiResponse } from "./readApiResponse";

const FAVORITES_API_URL = "/api/favorites";

export type FavoriteEntry = {
  anime_id: number;
  created_at: string;
};

type FavoriteResponse = {
  favorites: FavoriteEntry[];
  message?: string;
};

type FavoriteEntryResponse = {
  favorite?: FavoriteEntry;
  message?: string;
};

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

export async function getFavorites(): Promise<FavoriteEntry[]> {
  const response = await fetch(FAVORITES_API_URL, {
    method: "GET",
    credentials: "include",
  });

  const result = await readApiResponse<FavoriteResponse | ApiErrorResponse>(
    response,
  );

  if (!response.ok) {
    const errorResult = result as ApiErrorResponse;
    throw new Error(
      errorResult.error ?? errorResult.message ?? "Could not fetch favorites.",
    );
  }

  return (result as FavoriteResponse).favorites;
}

export async function addAnimeToFavorites(
  animeId: number,
  idempotencyKey: string,
): Promise<FavoriteEntry> {
  const response = await fetch(FAVORITES_API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({ animeId }),
  });

  const result = await readApiResponse<FavoriteEntryResponse>(response);

  if (response.status === 409) {
    if (
      result.message ===
        "This Idempotency-Key has already been used for a different request." ||
      result.message ===
        "A request with this Idempotency-Key is still being processed."
    ) {
      throw new Error(result.message);
    }

    if (result.message === "This anime is already in your favorites.") {
      const favorites = await getFavorites();
      const existingFavorite = favorites.find(
        (favorite) => favorite.anime_id === animeId,
      );

      if (existingFavorite) {
        return existingFavorite;
      }
    }

    throw new Error(result.message ?? "Could not update your favorites.");
  }

  if (!response.ok || !result.favorite) {
    throw new Error(result.message ?? "Could not add anime to favorites.");
  }

  return result.favorite;
}

export async function removeAnimeFromFavorites(animeId: number): Promise<void> {
  const response = await fetch(`${FAVORITES_API_URL}/${animeId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await readApiResponse<ApiErrorResponse>(response);

  if (!response.ok) {
    throw new Error(
      result.error ??
        result.message ??
        "Could not remove anime from favorites.",
    );
  }
}
