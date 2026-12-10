import type {
  AniListResponse,
  AniListPage,
  AniListAnime,
  BoximeSortOptions,
  BoximeFormatOptions,
  AniListInitialData,
} from "../types/anime";

type FetchAnimePageOptions = {
  searchTerm?: string | null;
  currentPage: number;
  sort: BoximeSortOptions;
  genres?: string[];
  formats?: BoximeFormatOptions[];
};

const apiFormatOptions: Record<BoximeFormatOptions, string> = {
  series: "TV",
  movie: "MOVIE",
  ova: "OVA",
  ona: "ONA",
  special: "SPECIAL",
  tv_short: "TV_SHORT",
};

const apiSortOptions: Record<BoximeSortOptions, string> = {
  score: "SCORE_DESC",
  year: "START_DATE_DESC",
  title: "TITLE_ROMAJI",
  trending: "TRENDING_DESC",
};

const ANILIST_API_URL = "https://graphql.anilist.co";
const RESULTS_PER_PAGE = 48;

export async function fetchInitialData(): Promise<AniListInitialData> {
  const REQUEST_QUERY = `
    query InitialDataFetch($formats: [MediaFormat]) {
      GenreCollection

      Page(page: 1, perPage: ${RESULTS_PER_PAGE}) {
        pageInfo {
          hasNextPage
          currentPage
        }

        media(
          type: ANIME,
          sort: TRENDING_DESC,
          isAdult: false,
          format_in: $formats
        ) {
          id
          title {
            romaji
            english
            native
          }
          episodes
          coverImage {
            large
            extraLarge
            color
            medium
          }
          seasonYear
          trending
          genres
          description(asHtml: false)
          format
          status
          duration
          bannerImage
          averageScore
          meanScore
          popularity
          season
          startDate {
            year
            month
            day
          }
          endDate {
            year
            month
            day
          }
          nextAiringEpisode {
            episode
            airingAt
            timeUntilAiring
          }
          airingSchedule(
            notYetAired: true,
            page: 1,
            perPage: 5
          ) {
            nodes {
              episode
              airingAt
              timeUntilAiring
            }
          }
          trailer {
            id
            site
            thumbnail
          }
          relations {
            edges {
              relationType
              node {
                id
                type
                format
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                }
              }
            }
          }
          characters(page: 1, perPage: 10) {
            edges {
              role
              node {
                id
                name {
                  full
                  native
                }
                image {
                  large
                }
                description
              }
              voiceActors(
                language: JAPANESE,
                sort: [RELEVANCE]
              ) {
                id
                name {
                  full
                }
                image {
                  large
                }
              }
            }
            pageInfo {
              hasNextPage
            }
          }
          studios {
            edges {
              isMain
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(ANILIST_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: REQUEST_QUERY,
      variables: {
        formats: ["MOVIE", "TV", "TV_SHORT", "OVA", "ONA", "SPECIAL"],
      },
    }),
  });

  const result = await response.json();
  const apiErrorMessage = result.errors
    ?.map((apiError: { message: string }) => apiError.message)
    .join("; ");

  if (!response.ok) {
    throw new Error(
      apiErrorMessage ??
        `AniList API request failed with status ${response.status}`,
    );
  }

  if (result.errors || !result.data?.Page || !result.data?.GenreCollection) {
    throw new Error(
      apiErrorMessage ?? "AniList API response is missing initial data.",
    );
  }

  return {
    page: result.data.Page,
    genres: result.data.GenreCollection,
  };
}

export async function fetchAnimePage({
  searchTerm,
  currentPage,
  sort,
  genres,
  formats,
}: FetchAnimePageOptions): Promise<AniListPage> {
  let operationName: string;
  const normalizedSearchTerm = searchTerm?.trim() || null;

  if (normalizedSearchTerm === null) {
    operationName = "CatalogFetch";
  } else {
    operationName = "TitleSearchFetch";
  }

  const REQUEST_QUERY = `
    query ${operationName}(
      $page: Int,
      $sort: [MediaSort],
      $searchTerm: String,
      $isAdult: Boolean = false,
      $genres: [String],
      $formats: [MediaFormat]
      
  
    ) {
      Page(page: $page, perPage: ${RESULTS_PER_PAGE}) {
        pageInfo {
          hasNextPage
          currentPage
        }
        media(
          type: ANIME,
          sort: $sort,
          search: $searchTerm,
          isAdult: $isAdult,
          genre_in: $genres,
          format_in: $formats
      
        ) {
          id
          title {
            romaji
            english
            native
          }

          episodes

          coverImage {
            large
            extraLarge
            color
            medium
          }

          seasonYear
          trending
          genres
          description(asHtml: false)

          # Additional anime details
          format
          status
          duration
          bannerImage
          averageScore
          meanScore
          popularity
          season

          startDate {
            year
            month
            day
          }

          endDate {
            year
            month
            day
          }

          nextAiringEpisode {
            episode
            airingAt
            timeUntilAiring
          }

          airingSchedule(
            notYetAired: true,
            page: 1,
            perPage: 5
          ) {
            nodes {
              episode
              airingAt
              timeUntilAiring
            }
          }

          trailer {
            id
            site
            thumbnail
          }

          relations {
            edges {
              relationType
              node {
                id
                type
                format
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                }
              }
            }
          }

          characters(page: 1, perPage: 10) {
            edges {
              role
              node {
                id
                name {
                  full
                  native
                }
                image {
                  large
                }
                description
              }
              voiceActors(
                language: JAPANESE,
                sort: [RELEVANCE]
              ) {
                id
                name {
                  full
                }
                image {
                  large
                }
              }
            }
            pageInfo {
              hasNextPage
            }
          }

          studios {
            edges {
              isMain
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  `;

  const VARIABLES = {
    page: currentPage,
    sort: apiSortOptions[sort],
    searchTerm: normalizedSearchTerm,
    genres: genres?.length ? genres : null,
    formats: formats?.length
      ? formats.map((format) => apiFormatOptions[format])
      : ["TV", "TV_SHORT", "MOVIE", "SPECIAL", "OVA", "ONA"],
  };

  const response = await fetch(ANILIST_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: REQUEST_QUERY,
      variables: VARIABLES,
    }),
  });

  const result: AniListResponse = await response.json();
  const resultPage = result.data?.Page;

  const apiErrorMessage = result.errors
    ?.map((apiError) => apiError.message)
    .join("; ");

  if (!response.ok) {
    throw new Error(
      apiErrorMessage ??
        `AniList API request failed with status ${response.status}`,
    );
  }

  if (result.errors || !resultPage) {
    throw new Error(
      apiErrorMessage ?? "AniList API response is missing expected data.",
    );
  }

  return resultPage;
}

export async function fetchAnimeByIds(
  animeIdArray: number[],
): Promise<AniListAnime[]> {
  if (animeIdArray.length === 0) {
    return [];
  }

  
const REQUEST_QUERY = `
  query ($ids: [Int], $perPage: Int) {
    Page(perPage: $perPage) {
      pageInfo {
        hasNextPage
        currentPage
      }

      media(id_in: $ids, type: ANIME) {
        id

        title {
          romaji
          english
          native
        }

        episodes

        coverImage {
          large
          extraLarge
          color
          medium
        }

        seasonYear
        averageScore
        trending
        genres
        description(asHtml: false)

        # Additional anime details
        format
        status
        duration
        bannerImage
        meanScore
        popularity
        season

        startDate {
          year
          month
          day
        }

        endDate {
          year
          month
          day
        }

        nextAiringEpisode {
          episode
          airingAt
          timeUntilAiring
        }

        airingSchedule(
          notYetAired: true,
          page: 1,
          perPage: 5
        ) {
          nodes {
            episode
            airingAt
            timeUntilAiring
          }
        }

        trailer {
          id
          site
          thumbnail
        }

        relations {
          edges {
            relationType
            node {
              id
              type
              format
              title {
                romaji
                english
              }
              coverImage {
                large
              }
            }
          }
        }

        characters(page: 1, perPage: 10) {
          edges {
            role
            node {
              id
              name {
                full
                native
              }
              image {
                large
              }
              description
            }
            voiceActors(
              language: JAPANESE,
              sort: [RELEVANCE]
            ) {
              id
              name {
                full
              }
              image {
                large
              }
            }
          }
          pageInfo {
            hasNextPage
          }
        }

        studios {
          edges {
            isMain
            node {
              id
              name
            }
          }
        }
      }
    }
  }
`;


  const VARIABLES = {
    ids: animeIdArray,
    perPage: animeIdArray.length,
  };

  const response = await fetch(ANILIST_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: REQUEST_QUERY,
      variables: VARIABLES,
    }),
  });

  const result: AniListResponse = await response.json();
  const resultPage = result.data?.Page;
  const resultMedia = resultPage?.media;

  const apiErrorMessage = result.errors
    ?.map((apiError) => apiError.message)
    .join("; ");

  if (!response.ok) {
    throw new Error(
      apiErrorMessage ??
        `AniList API request failed with status ${response.status}`,
    );
  }

  if (result.errors || !resultMedia) {
    throw new Error(
      apiErrorMessage ?? "AniList API response is missing expected data.",
    );
  }

  return resultMedia;
}
