import { createContext } from "react";
import type { useAnime } from "../../hooks/useAnime";
import type { useSearch } from "../../hooks/useSearch";

type AnimeContextType = ReturnType<typeof useAnime> & {
  search: ReturnType<typeof useSearch>;
};

export const AnimeContext = createContext<AnimeContextType | undefined>(
  undefined,
);