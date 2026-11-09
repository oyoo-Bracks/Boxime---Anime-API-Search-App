import { createContext } from "react";
import type { useAnime } from "../../hooks/useAnime";

type AnimeContextType = ReturnType<typeof useAnime>;

export const AnimeContext = createContext<AnimeContextType | undefined>(
  undefined,
);