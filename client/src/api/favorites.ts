export type FavoriteEntry = {
  anime_id: number;
  created_at: string;
};

type FavoriteResponse = {
  favorites: FavoriteEntry[];
  message?: string;
};

export async function getFavorites(): Promise<FavoriteEntry[]> {
  const response = await fetch("http://localhost:3000/api/favorites", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Could not fetch favorites.");
  }

  const result = (await response.json()) as FavoriteResponse;

  return result.favorites;
}

export async function addAnimeToFavorites(
  animeId: number,
): Promise<FavoriteEntry> {
  const response = await fetch("http://localhost:3000/api/favorites", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ animeId }),
  });

  const result = (await response.json()) as {
    favorite?: FavoriteEntry;
    message?: string;
  };

  if (!response.ok || !result.favorite) {
    throw new Error(result.message ?? "Could not add anime to favorites.");
  }

  return result.favorite;
}

export async function removeAnimeFromFavorites(animeId: number): Promise<void> {
  const response = await fetch(
    `http://localhost:3000/api/favorites/${animeId}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  const result = (await response.json()) as { message?: string };

  if (!response.ok) {
    throw new Error(result.message ?? "Could not remove anime from favorites.");
  }
}
