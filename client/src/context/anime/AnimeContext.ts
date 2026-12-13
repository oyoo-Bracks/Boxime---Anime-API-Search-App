import { createContext } from "react";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";
import type { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import type { useRelatedAnimeCache } from "../../hooks/useRelatedAnime";
import type { useHeroAnime } from "../../hooks/useHeroAnime";

type AnimeContextType = ReturnType<typeof useAnime> & {
  search: ReturnType<typeof useSearch>;
  catalogViewMode: ReturnType<typeof useCatalogViewMode>;
  relatedAnimeCache: ReturnType<typeof useRelatedAnimeCache>;
  heroAnimeCacheVersion: number;
  handleHeroAnimeCacheChange: () => void;
  heroLeftAnime: ReturnType<typeof useHeroAnime>["heroAnime"];
  heroRightRandomAnime: ReturnType<typeof useHeroAnime>["heroAnime"];
  selectHeroLeftAnime: ReturnType<typeof useHeroAnime>["selectRandomAnime"];
  selectHeroRightAnime: ReturnType<typeof useHeroAnime>["selectRandomAnime"];
};

export const AnimeContext = createContext<AnimeContextType | undefined>(
  undefined,
);
