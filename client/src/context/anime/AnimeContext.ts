import { createContext } from "react";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";
import type { useCatalogViewMode } from "../../hooks/useCatalogViewMode";

type AnimeContextType = ReturnType<typeof useAnime> & {
  search: ReturnType<typeof useSearch>;
  catalogViewMode: ReturnType<typeof useCatalogViewMode>;
};

export const AnimeContext = createContext<AnimeContextType | undefined>(
  undefined,
);
