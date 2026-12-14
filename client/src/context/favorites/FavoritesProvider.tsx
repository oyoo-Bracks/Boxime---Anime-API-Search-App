import { type ReactNode, useEffect, useState } from "react";
import {
  getFavorites,
  addAnimeToFavorites,
  removeAnimeFromFavorites,
  type FavoriteEntry,
} from "../../api/favorites";

import { FavoritesContext } from "./FavoritesContext";

type FavoritesProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function FavoritesProvider({
  children,
  userId,
}: FavoritesProviderProps) {
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);
  const [favoritesError, setFavoritesError] = useState("");

  useEffect(() => {
    async function loadFavorites() {
      if (userId === null) {
        setFavorites([]);
        setIsLoadingFavorites(false);
        return;
      }

      setIsLoadingFavorites(true);
      setFavoritesError("");

      try {
        const result = await getFavorites();
        setFavorites(result);
      } catch (error) {
        setFavoritesError(
          error instanceof Error
            ? error.message
            : "Could not load your favorites.",
        );
      } finally {
        setIsLoadingFavorites(false);
      }
    }

    void loadFavorites();
  }, [userId]);

  async function handleAddToFavorites(animeId: number) {
    const storageKey = `boxime:pending-favorite:${userId}:${animeId}`;

    try {
      let idempotencyKey = sessionStorage.getItem(storageKey);

      if (!idempotencyKey) {
        idempotencyKey = crypto.randomUUID();
        sessionStorage.setItem(storageKey, idempotencyKey);
      }

      setFavoritesError("");

      const newFavorite = await addAnimeToFavorites(animeId, idempotencyKey);

      sessionStorage.removeItem(storageKey);

      setFavorites((previousFavorites) =>
        previousFavorites.some((favorite) => favorite.anime_id === animeId)
          ? previousFavorites
          : [...previousFavorites, newFavorite],
      );
    } catch (error) {
      setFavoritesError(
        error instanceof Error
          ? error.message
          : "Could not add anime to favorites.",
      );

      throw error;
    }
  }

  async function handleRemoveFromFavorites(animeId: number) {
    setFavoritesError("");

    try {
      await removeAnimeFromFavorites(animeId);

      setFavorites((previousFavorites) =>
        previousFavorites.filter((favorite) => favorite.anime_id !== animeId),
      );
    } catch (error) {
      setFavoritesError(
        error instanceof Error
          ? error.message
          : "Could not remove anime from favorites.",
      );

      throw error;
    }
  }

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isLoadingFavorites,
        favoritesError,
        handleAddToFavorites,
        handleRemoveFromFavorites,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
