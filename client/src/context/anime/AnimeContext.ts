import { createContext } from "react";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";
import type { useCatalogViewMode } from "../../hooks/useCatalogViewMode";
import type { useRelatedAnimeCache } from "../../hooks/useRelatedAnime";

type AnimeContextType = ReturnType<typeof useAnime> & {
  search: ReturnType<typeof useSearch>;
  catalogViewMode: ReturnType<typeof useCatalogViewMode>;
  relatedAnimeCache: ReturnType<typeof useRelatedAnimeCache>;
};

export const AnimeContext = createContext<AnimeContextType | undefined>(
  undefined,
);
