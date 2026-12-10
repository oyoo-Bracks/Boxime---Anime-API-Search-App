import { createContext } from "react";
import type { FavoriteEntry } from "../../api/favorites";

export type FavoritesContextType = {
  favorites: FavoriteEntry[];
  isLoadingFavorites: boolean;
  favoritesError: string;
  handleAddToFavorites: (animeId: number) => Promise<void>;
  handleRemoveFromFavorites: (animeId: number) => Promise<void>;
};

export const FavoritesContext =
  createContext<FavoritesContextType | null>(null);