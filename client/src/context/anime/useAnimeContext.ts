import { useContext } from "react";
import { AnimeContext } from "./AnimeContext";

export function useAnimeContext() {
  const context = useContext(AnimeContext);

  if (!context) {
    throw new Error("useAnimeContext must be used within an AnimeProvider");
  }

  return context;
}