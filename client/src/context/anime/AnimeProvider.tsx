import { AnimeContext } from "./AnimeContext";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import { useEffect, type ReactNode } from "react";
import { useRelatedAnimeCache } from "../../hooks/useRelatedAnime";

type AnimeProviderProps = {
  children: ReactNode;
};

export function AnimeProvider({ children }: AnimeProviderProps) {
  const animeData = useAnime();
  const search = useSearch();
  const catalogViewMode = useCatalogViewMode("grid");
  const { initializeAnimeData } = animeData;
  const relatedAnimeCache = useRelatedAnimeCache();

  useEffect(() => {
    void initializeAnimeData();
  }, [initializeAnimeData]);

  return (
    <AnimeContext.Provider value={{ ...animeData, search, catalogViewMode, relatedAnimeCache }}>
      {children}
    </AnimeContext.Provider>
  );
}
