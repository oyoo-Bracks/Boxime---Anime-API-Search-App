import type { ReactNode } from "react";
import { AnimeContext } from "./AnimeContext";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";

type AnimeProviderProps = {
  children: ReactNode;
};

export function AnimeProvider({ children }: AnimeProviderProps) {
  const animeData = useAnime();
  const search = useSearch();

  return (
    <AnimeContext.Provider value={{ ...animeData, search }}>
      {children}
    </AnimeContext.Provider>
  );
}