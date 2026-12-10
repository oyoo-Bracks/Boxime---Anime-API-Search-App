import { AnimeContext } from "./AnimeContext";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import { useEffect, type ReactNode, useState, useCallback } from "react";
import { useRelatedAnimeCache } from "../../hooks/useRelatedAnime";
import { useHeroAnime } from "../../hooks/useHeroAnime";

type AnimeProviderProps = {
  children: ReactNode;
};

export function AnimeProvider({ children }: AnimeProviderProps) {
  const [heroAnimeCacheVersion, setHeroAnimeCacheVersion] = useState(0);

  const handleHeroAnimeCacheChange = useCallback(() => {
    setHeroAnimeCacheVersion((version) => version + 1);
  }, []);
  const animeData = useAnime(undefined, undefined, handleHeroAnimeCacheChange);
  const { heroAnime: heroLeftAnime, selectRandomAnime: selectHeroLeftAnime } =
    useHeroAnime(animeData.heroAnimeCache, heroAnimeCacheVersion);

  const {
    heroAnime: heroRightRandomAnime,
    selectRandomAnime: selectHeroRightAnime,
  } = useHeroAnime(animeData.heroAnimeCache, heroAnimeCacheVersion);
  const search = useSearch();
  const catalogViewMode = useCatalogViewMode("grid");
  const { initializeAnimeData } = animeData;
  const relatedAnimeCache = useRelatedAnimeCache();

  useEffect(() => {
     void initializeAnimeData()
  
  }, [initializeAnimeData]);

  return (
    <AnimeContext.Provider
      value={{
        ...animeData,
        search,
        catalogViewMode,
        relatedAnimeCache,
        heroAnimeCacheVersion,
        handleHeroAnimeCacheChange,
        heroLeftAnime,
        heroRightRandomAnime,
        selectHeroLeftAnime,
        selectHeroRightAnime,
      }}
    >
      {children}
    </AnimeContext.Provider>
  );
}
