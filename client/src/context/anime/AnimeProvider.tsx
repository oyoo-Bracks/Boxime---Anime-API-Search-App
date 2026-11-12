import type { ReactNode } from "react";
import { AnimeContext } from "./AnimeContext";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useCatalogViewMode } from "../../hooks/useCatalogViewMode";

type AnimeProviderProps = {
  children: ReactNode;
};

export function AnimeProvider({ children }: AnimeProviderProps) {
  const animeData = useAnime();
  const search = useSearch();
  const catalogViewMode = useCatalogViewMode("grid");

  return (
    <AnimeContext.Provider value={{ ...animeData, search, catalogViewMode }}>
      {children}
    </AnimeContext.Provider>
  );
}