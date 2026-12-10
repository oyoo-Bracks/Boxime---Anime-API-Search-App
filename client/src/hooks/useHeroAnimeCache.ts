
import { useCallback, useState } from "react";
import type { AniListAnime } from "../types/anime";

export type HeroAnimeCache = Map<number, AniListAnime>;

const HERO_CACHE_LIMIT = 20;
const HERO_CACHE_REPLACEMENT_COUNT = 5;

function shuffleAnime<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[i],
    ];
  }

  return shuffled;
}

export function useHeroAnimeCache(
  sharedCache?: HeroAnimeCache,
  onCacheChange?: () => void,
) {
  const [heroAnimeCache] = useState<HeroAnimeCache>(
    () => sharedCache ?? new Map<number, AniListAnime>(),
  );

  const updateHeroAnimeCache = useCallback(
    (newAnime: AniListAnime[]) => {
      const knownIds = new Set(heroAnimeCache.keys());

      const uniqueAnime = newAnime.filter((item) => {
        if (knownIds.has(item.id)) {
          return false;
        }

        knownIds.add(item.id);
        return true;
      });

      const selectedAnime = shuffleAnime(uniqueAnime).slice(
        0,
        HERO_CACHE_REPLACEMENT_COUNT,
      );

      if (selectedAnime.length === 0) {
        return;
      }

      const existingIds = shuffleAnime([...heroAnimeCache.keys()]);
      const removalCount = Math.min(selectedAnime.length, existingIds.length);

      existingIds.slice(0, removalCount).forEach((id) => {
        heroAnimeCache.delete(id);
      });

      selectedAnime.forEach((item) => {
        heroAnimeCache.set(item.id, item);
      });

      onCacheChange?.();
    },
    [heroAnimeCache, onCacheChange],
  );

  const initializeHeroAnimeCache = useCallback(
    (anime: AniListAnime[]) => {
      if (heroAnimeCache.size > 0) {
        return;
      }

      const uniqueAnime = [
        ...new Map(anime.map((item) => [item.id, item])).values(),
      ];

      const selectedAnime = shuffleAnime(uniqueAnime).slice(
        0,
        HERO_CACHE_LIMIT,
      );

      selectedAnime.forEach((item) => {
        heroAnimeCache.set(item.id, item);
      });

      if (selectedAnime.length > 0) {
        onCacheChange?.();
      }
    },
    [heroAnimeCache, onCacheChange],
  );

  const manageHeroAnimeCache = useCallback(
    (newAnime: AniListAnime[]) => {
      if (heroAnimeCache.size === 0) {
        initializeHeroAnimeCache(newAnime);
      } else {
        updateHeroAnimeCache(newAnime);
      }
    },
    [heroAnimeCache, initializeHeroAnimeCache, updateHeroAnimeCache],
  );

  return {
    heroAnimeCache,
    updateHeroAnimeCache,
    initializeHeroAnimeCache,
    manageHeroAnimeCache,
  };
}
