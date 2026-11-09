import type { ReactNode } from "react";
import { AnimeContext } from "./AnimeContext";
import { useAnime } from "../../hooks/useAnime";

type AnimeProviderProps = {
  children: ReactNode;
};

export function AnimeProvider({ children }: AnimeProviderProps) {
  const animeData = useAnime();

  return (
    <AnimeContext.Provider value={animeData}>
      {children}
    </AnimeContext.Provider>
  );
}