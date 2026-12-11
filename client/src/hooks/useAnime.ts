import { useCallback, useRef, useState } from "react";
import type {
  AniListAnime,
  BoximeFormatOptions,
  BoximeSortOptions,
} from "../types/anime";
import { fetchAnimePage, fetchInitialData } from "../api/anilist";
import { mockAnime } from "../data/mockAnime";
import { useHeroAnimeCache, type HeroAnimeCache } from "./useHeroAnimeCache";

export type GetAnimeOptions = {
  searchTerm: string;
  requestSort: BoximeSortOptions;
  genres?: string[];
  formats?: BoximeFormatOptions[];
  appendUnique?: boolean;
};

type SharedInitialAnimeData = {
  anime: AniListAnime[];
  genres: string[];
  currentPage: number;
  hasNextPage: boolean;
};

type FetchAnimeCatalogOptions = {
  requestSort: BoximeSortOptions;
  genres?: string[];
  formats?: BoximeFormatOptions[];
};

type LoadMoreAnimeOptions = {
  searchTerm: string;
  requestSort: BoximeSortOptions;
  genres?: string[];
  formats?: BoximeFormatOptions[];
};

type CatalogCacheEntry = {
  key: string;
  anime: AniListAnime[];
  currentPage: number;
  hasNextPage: boolean;
};

export function useAnime(
  sharedCatalogCache?: Map<string, CatalogCacheEntry>,
  sharedHeroAnimeCache?: HeroAnimeCache,
  onHeroAnimeCacheChange?: () => void,
) {
  const [anime, setAnime] = useState<AniListAnime[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(true);
  const lastRequestId = useRef(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [displayedQuery, setDisplayedQuery] = useState("");
  const initialCatalogCache = useRef<CatalogCacheEntry | null>(null);
  const [heroAnimeLoading, setHeroAnimeLoading] = useState(false);
  const [catalogCache] = useState(
    () => sharedCatalogCache ?? new Map<string, CatalogCacheEntry>(),
  );

  const { heroAnimeCache, updateHeroAnimeCache, manageHeroAnimeCache } =
    useHeroAnimeCache(sharedHeroAnimeCache, onHeroAnimeCacheChange);

  const genresCache = useRef<string[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [initialAnime, setInitialAnime] = useState<AniListAnime[]>([]);
  const [initialCurrentPage, setInitialCurrentPage] = useState(1);
  const [initialHasNextPage, setInitialHasNextPage] = useState(true);

  const USE_MOCK_DATA = false;

  // for specific search term
  async function getAnime({
    searchTerm,
    requestSort,
    genres,
    formats,
    appendUnique = false,
  }: GetAnimeOptions) {
    const requestId = ++lastRequestId.current;

    if (USE_MOCK_DATA) {
      const normalizedSearchTerm = searchTerm.trim().toLocaleLowerCase();
      const mockResults = mockAnime.filter((item) => {
        const title = `${item.title.english ?? ""} ${item.title.romaji}`;
        return title.toLocaleLowerCase().includes(normalizedSearchTerm);
      });

      setAnime(mockResults);
      setCurrentPage(1);
      setHasNextPage(false);
      setDisplayedQuery(searchTerm);
      setError(null);
      setIsLoading(false);
      setLoadingMessage("");
      return;
    }

    console.log("fetching specific anime for search term:", searchTerm);
    setIsLoading(true);
    setLoadingMessage(`Searching for "${searchTerm}"...`);
    setError(null);
    setCurrentPage(1);
    try {
      const resultPage = await fetchAnimePage({
        searchTerm,
        currentPage: 1,
        sort: requestSort,
        genres,
        formats,
      });
      if (requestId !== lastRequestId.current) {
        console.log("ignoring stale response for search term:", searchTerm);
        return;
      }
      const animeResults = resultPage.media;
      manageHeroAnimeCache(animeResults);

      if (appendUnique) {
        setAnime((previousAnime) => {
          const knownIds = new Set(previousAnime.map((item) => item.id));
          const newAnime = animeResults.filter((item) => {
            if (knownIds.has(item.id)) {
              return false;
            }

            knownIds.add(item.id);
            return true;
          });

          return [...previousAnime, ...newAnime];
        });
      } else {
        setAnime(animeResults);
      }

      setCurrentPage(resultPage.pageInfo.currentPage);
      setHasNextPage(resultPage.pageInfo.hasNextPage);
      setDisplayedQuery(searchTerm);
    } catch (error) {
      if (requestId === lastRequestId.current) {
        console.error(`Failed to search AniList for "${searchTerm}":`, error);
        setError("Failed to fetch anime data. Please try again later.");
      }
    } finally {
      if (requestId === lastRequestId.current) {
        setIsLoading(false);
      }
    }
  }

  // fetch initial anime catalog and genre collection

  const initializeAnimeData = useCallback(async () => {
    if (genresCache.current.length > 0) {
      return;
    }

    const requestId = ++lastRequestId.current;
    if (USE_MOCK_DATA) {
      setInitialAnime(mockAnime);
      setAnime(mockAnime);
      setGenres([]);
      setIsLoading(false);
      setLoadingMessage("");
      setDisplayedQuery("");
      setHeroAnimeLoading(false);
      return;
    }
    setHeroAnimeLoading(true);
    setIsLoading(true);
    setLoadingMessage("Initializing Boxime...");
    setError(null);

    try {
      const result = await fetchInitialData();

      if (requestId !== lastRequestId.current) {
        console.log("Ignoring stale initial data response");
        return;
      }

      genresCache.current = result.genres;
      setGenres(result.genres);

      // store the initial anime catalog.
      const initialAnime = result.page.media;

      manageHeroAnimeCache(initialAnime);
    

      const initialCacheEntry: CatalogCacheEntry = {
        key: JSON.stringify({
          requestSort: "trending",
          genres: [],
          formats: [],
        }),
        anime: initialAnime,
        currentPage: result.page.pageInfo.currentPage,
        hasNextPage: result.page.pageInfo.hasNextPage,
      };

      initialCatalogCache.current = initialCacheEntry;
      catalogCache.set(initialCacheEntry.key, initialCacheEntry);


      setInitialAnime(initialAnime);
      setInitialCurrentPage(result.page.pageInfo.currentPage);
      setInitialHasNextPage(result.page.pageInfo.hasNextPage);
      setAnime(initialAnime);
      setCurrentPage(result.page.pageInfo.currentPage);
      setHasNextPage(result.page.pageInfo.hasNextPage);
      setDisplayedQuery("");
    } catch (error) {
      if (requestId === lastRequestId.current) {
        console.error("Failed to initialize Boxime:", error);
        setError("Failed to initialize Boxime. Please try again later.");
      }
    } finally {
      if (requestId === lastRequestId.current) {
        setIsLoading(false);
        setLoadingMessage("");
        setHeroAnimeLoading(false);
        
      }
    }
  }, [USE_MOCK_DATA, catalogCache, manageHeroAnimeCache]);

  const initializeFromSharedInitialData = useCallback(
    ({ anime, genres, currentPage, hasNextPage }: SharedInitialAnimeData) => {
      // invalidate any previous requests
      lastRequestId.current++;

      manageHeroAnimeCache(anime);

      setInitialAnime(anime);

      setAnime(anime);
      setGenres(genres);
      genresCache.current = genres;

      setCurrentPage(currentPage);
      setHasNextPage(hasNextPage);
      setDisplayedQuery("");
      setError(null);
      setIsLoading(false);
      setLoadingMessage("");

      const initialCacheEntry: CatalogCacheEntry = {
        key: JSON.stringify({
          requestSort: "trending",
          genres: [],
          formats: [],
        }),
        anime,
        currentPage,
        hasNextPage,
      };

      initialCatalogCache.current = initialCacheEntry;
      catalogCache.set(initialCacheEntry.key, initialCacheEntry);
    },
    [catalogCache, manageHeroAnimeCache],
  );

  //for initial catalog fetching on site load
  const fetchAnimeCatalog = useCallback(
    async ({ requestSort, genres, formats }: FetchAnimeCatalogOptions) => {
      const requestId = ++lastRequestId.current;
      const cacheKey = JSON.stringify({
        requestSort,
        genres: [...(genres ?? [])].sort(),
        formats: [...(formats ?? [])].sort(),
      });

      const cachedCatalog = catalogCache.get(cacheKey);

      if (cachedCatalog) {
        console.log("Restoring anime catalog from cache");
        manageHeroAnimeCache(cachedCatalog.anime);

        setAnime(cachedCatalog.anime);
        setCurrentPage(cachedCatalog.currentPage);
        setHasNextPage(cachedCatalog.hasNextPage);
        setDisplayedQuery("");
        setError(null);
        setIsLoading(false);
        setLoadingMessage("");
        return;
      }

      if (USE_MOCK_DATA) {
        setAnime(mockAnime);
        setCurrentPage(1);
        setHasNextPage(false);
        setDisplayedQuery("");
        setError(null);
        setIsLoading(false);
        setLoadingMessage("");
        return;
      }

      setIsLoading(true);
      setLoadingMessage("Loading anime catalog...");
      setError(null);

      try {
        const resultPage = await fetchAnimePage({
          searchTerm: null,
          currentPage: 1,
          sort: requestSort,
          genres,
          formats,
        });

        if (requestId !== lastRequestId.current) {
          console.log("ignoring stale response for initial anime fetch");
          return;
        }
        manageHeroAnimeCache(resultPage.media);

        if (resultPage.media.length > 0) {
          const cacheEntry: CatalogCacheEntry = {
            key: cacheKey,
            anime: resultPage.media,
            currentPage: resultPage.pageInfo.currentPage,
            hasNextPage: resultPage.pageInfo.hasNextPage,
          };

          catalogCache.set(cacheKey, cacheEntry);

          if (
            requestSort === "trending" &&
            (genres?.length ?? 0) === 0 &&
            (formats?.length ?? 0) === 0
          ) {
            initialCatalogCache.current = cacheEntry;
          }
        }

        setAnime(resultPage.media);
        setCurrentPage(resultPage.pageInfo.currentPage);
        setHasNextPage(resultPage.pageInfo.hasNextPage);
        setDisplayedQuery("");
      } catch (error) {
        if (requestId === lastRequestId.current) {
          console.error(
            `Failed to load the AniList catalog sorted by "${requestSort}":`,
            error,
          );
          setError("Failed to load anime. Please try again later.");
        }
      } finally {
        if (requestId === lastRequestId.current) {
          setIsLoading(false);
        }
      }
    },
    [USE_MOCK_DATA, catalogCache, manageHeroAnimeCache],
  );

  // getting the next page of anime result from Anilist
  async function loadMoreAnime({
    searchTerm,
    requestSort,
    genres,
    formats,
  }: LoadMoreAnimeOptions) {
    if (!hasNextPage || isLoading) {
      return;
    }
    const requestId = ++lastRequestId.current;

    console.log(
      "loading more anime for search term:",
      searchTerm,
      "Sort option:",
      requestSort,
    );

    setIsLoading(true);
    setLoadingMessage(`Loading more anime for "${searchTerm}"...`);
    setError(null);

    try {
      const resultPage = await fetchAnimePage({
        searchTerm: searchTerm || null,
        currentPage: currentPage + 1,
        sort: requestSort,
        genres,
        formats,
      });

      if (requestId !== lastRequestId.current) {
        console.log("ignoring stale response for load more anime");
        return;
      }
      const animeResults = resultPage.media;

      updateHeroAnimeCache(animeResults);

      setAnime((previousAnime) => {
        const knownIds = new Set(previousAnime.map((item) => item.id));
        const newAnime = animeResults.filter((item) => {
          if (knownIds.has(item.id)) {
            return false;
          }

          knownIds.add(item.id);
          return true;
        });

        return [...previousAnime, ...newAnime];
      });
      setCurrentPage(resultPage.pageInfo.currentPage);
      setHasNextPage(resultPage.pageInfo.hasNextPage);
    } catch (error) {
      if (requestId === lastRequestId.current) {
        console.error(
          `Failed to load more AniList results for "${searchTerm}":`,
          error,
        );
        setError("Failed to load more anime. Please try again.");
      }
    } finally {
      if (requestId === lastRequestId.current) {
        setIsLoading(false);
      }
    }
  }

  function clearAnimeResults() {
    // Invalidate any pending search request
    lastRequestId.current++;

    setAnime([]);
    setCurrentPage(1);
    setHasNextPage(false);
    setDisplayedQuery("");
    setError(null);
    setIsLoading(false);
    setLoadingMessage("");
  }

  return {
    anime,
    isLoading,
    error,
    currentPage,
    hasNextPage,
    loadingMessage,
    displayedQuery,
    genres,
    getAnime,
    initializeAnimeData,
    fetchAnimeCatalog,
    loadMoreAnime,
    initialAnime,
    initializeFromSharedInitialData,
    initialCurrentPage,
    initialHasNextPage,
    catalogCache,
    heroAnimeCache,
    clearAnimeResults,
    heroAnimeLoading,
  };
}
