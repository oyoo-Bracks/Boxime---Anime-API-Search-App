import { useState } from "react";

export type CatalogViewMode = "grid" | "list";

export function useCatalogViewMode(
  initialViewMode: CatalogViewMode = "grid",
) {
  const [animeCardViewMode, setAnimeCardViewMode] = useState<CatalogViewMode>(initialViewMode);

  return {
    viewMode: animeCardViewMode,
    setViewMode: setAnimeCardViewMode,
  };
}