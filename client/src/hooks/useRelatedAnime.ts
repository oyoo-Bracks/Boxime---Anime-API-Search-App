import { useCallback, useRef } from "react";
import type { AniListAnimeRelation, AniListAnime } from "../types/anime";
import { fetchAnimeByIds } from "../api/anilist";

const SUPPORTED_ANIME_FORMATS = new Set([
  "TV",
  "TV_SHORT",
  "MOVIE",
  "SPECIAL",
  "OVA",
  "ONA",
]);

export function isSupportedAnime(anime: AniListAnimeRelation): boolean {
  return anime.format != null && SUPPORTED_ANIME_FORMATS.has(anime.format);
}

export function useRelatedAnimeCache() {
  const relatedAnimeCache = useRef(new Map<number, AniListAnime>());

  return relatedAnimeCache;
}

export function useRelatedAnime(
  openAnimeModal: (anime: AniListAnime, cardElement: HTMLElement) => void,
  relatedAnimeCache: ReturnType<typeof useRelatedAnimeCache>,
) {

  const prefetchRelatedAnime = useCallback(
    async (relatedAnime: AniListAnimeRelation[]) => {
      const animeToFetch = relatedAnime.filter(
        (anime) =>
          isSupportedAnime(anime) && !relatedAnimeCache.current.has(anime.id),
      );

      if (animeToFetch.length === 0) return;

      try {
        const fetchedAnime = await fetchAnimeByIds(
          animeToFetch.map((anime) => anime.id),
        );

        fetchedAnime.forEach((anime) => {
          relatedAnimeCache.current.set(anime.id, anime);
        });
      } catch (error) {
        console.error("Error prefetching related anime:", error);
      }
    },
    [relatedAnimeCache],
  );
  async function handleOpenRelatedAnime(
    animeId: number,
    cardElement: HTMLElement,
  ) {
    try {
      let relatedAnime = relatedAnimeCache.current.get(animeId);

      if (!relatedAnime) {
        const [fetchedAnime] = await fetchAnimeByIds([animeId]);

        if (!fetchedAnime) {
          throw new Error("Could not find the related anime.");
        }

        relatedAnime = fetchedAnime;
        relatedAnimeCache.current.set(animeId, relatedAnime);
      }

      openAnimeModal(relatedAnime, cardElement);
    } catch (error) {
      console.error("Error opening related anime:", error);
    }
  }

  return {
    handleOpenRelatedAnime,
    prefetchRelatedAnime,
  };
}
