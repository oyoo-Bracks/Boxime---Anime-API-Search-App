
import { useState, useEffect, useCallback, useRef } from "react";
import type { AniListAnime } from "../types/anime";
import type { HeroAnimeCache } from "./useHeroAnimeCache";

//const HERO_ROTATION_INTERVAL = 10 * 60 * 1000;
const HERO_ROTATION_INTERVAL = 5 * 1000;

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

export function useHeroAnime(
  heroAnimeCache: HeroAnimeCache,
  cacheVersion: number,
) {
  const [heroAnime, setHeroAnime] = useState<AniListAnime | null>(null);

  const animeQueue = useRef<number[]>([]);
  const currentAnimeRef = useRef<AniListAnime | null>(null);
  const hasStartedCycle = useRef(false);

  const selectRandomAnime = useCallback(() => {
    const currentAnime = currentAnimeRef.current;

    if (!currentAnime && heroAnimeCache.size > 0) {
      const initialAnime = shuffleAnime([
        ...heroAnimeCache.values(),
      ])[0];

      if (initialAnime) {
        currentAnimeRef.current = initialAnime;
        setHeroAnime(initialAnime);
      }

      return;
    }

    if (animeQueue.current.length === 0) {
      const animeIds = [...heroAnimeCache.keys()];

      if (!hasStartedCycle.current && animeIds.length > 1) {
        const currentIndex = animeIds.indexOf(currentAnime?.id ?? -1);

        if (currentIndex !== -1) {
          animeIds.splice(currentIndex, 1);
        }
      }

      animeQueue.current = shuffleAnime(animeIds);
      hasStartedCycle.current = true;

      if (
        animeQueue.current.length > 1 &&
        animeQueue.current[0] === currentAnime?.id
      ) {
        [animeQueue.current[0], animeQueue.current[1]] = [
          animeQueue.current[1],
          animeQueue.current[0],
        ];
      }
    }

    let nextAnime: AniListAnime | undefined;

    while (animeQueue.current.length > 0) {
      const nextId = animeQueue.current.shift()!;
      nextAnime = heroAnimeCache.get(nextId);

      if (nextAnime) {
        break;
      }
    }

    if (!nextAnime) {
      return;
    }

    currentAnimeRef.current = nextAnime;
    setHeroAnime(nextAnime);
  }, [heroAnimeCache]);

  useEffect(() => {
    if (heroAnime || heroAnimeCache.size === 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const initialAnime = shuffleAnime([
        ...heroAnimeCache.values(),
      ])[0];

      if (initialAnime) {
        currentAnimeRef.current = initialAnime;
        setHeroAnime(initialAnime);
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [cacheVersion, heroAnime, heroAnimeCache]);

  useEffect(() => {
    if (!heroAnime) {
      return;
    }

    const intervalId = window.setInterval(() => {
      selectRandomAnime();
    }, HERO_ROTATION_INTERVAL);

    return () => window.clearInterval(intervalId);
  }, [heroAnime, selectRandomAnime]);

  return {
    heroAnime,
    selectRandomAnime,
  };
}
