
import { readApiResponse } from "./readApiResponse";
import {baseLAN_url} from "./auth";

const FAVORITES_API_URL = `${baseLAN_url}:3000/api/favorites`;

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

  const result = await readApiResponse<
    FavoriteResponse | ApiErrorResponse
  >(response);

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
): Promise<FavoriteEntry> {
  const response = await fetch(FAVORITES_API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ animeId }),
  });

  const result = await readApiResponse<
    FavoriteEntryResponse | ApiErrorResponse
  >(response);

  if (!response.ok || !("favorite" in result) || !result.favorite) {
    throw new Error(
      ("error" in result ? result.error : undefined) ??
        result.message ??
        "Could not add anime to favorites.",
    );
  }

  return result.favorite;
}

export async function removeAnimeFromFavorites(
  animeId: number,
): Promise<void> {
  const response = await fetch(`${FAVORITES_API_URL}/${animeId}`, {
    method: "DELETE",
    credentials: "include",
  });

  const result = await readApiResponse<ApiErrorResponse>(response);

  if (!response.ok) {
    throw new Error(
      result.error ?? result.message ?? "Could not remove anime from favorites.",
    );
  }
}
