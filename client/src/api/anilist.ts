import type {
  AniListResponse,
  AnimeSortOptions,
  AniListPage,
} from "../types/anime";

type FetchAnimePageOptions = {
  searchTerm?: string | null;
  currentPage: number;
  sort: AnimeSortOptions;
};

const apiSortOptions: Record<AnimeSortOptions, string> = {
  score: "SCORE_DESC",
  year: "START_DATE_DESC",
  title: "TITLE_ROMAJI",
};

const ANILIST_API_URL = "https://graphql.anilist.co";
const RESULTS_PER_PAGE = 10;

export async function fetchAnimePage({
  searchTerm,
  currentPage,
  sort,
}: FetchAnimePageOptions): Promise<AniListPage> {
  const REQUEST_QUERY = `
          query ($page: Int, $sort: [MediaSort], $searchTerm: String, $isAdult: Boolean = false) {
            Page(page: $page, perPage: ${RESULTS_PER_PAGE}) {
              pageInfo {
                hasNextPage
                currentPage
              }
              media(type: ANIME, sort: $sort, search: $searchTerm, isAdult: $isAdult) {
                id
                title {
                  romaji
                  english
                }
                coverImage {
                  large
                  extraLarge
                }
                seasonYear
                averageScore
                genres
                description(asHtml: false)
              }
            }
          }
        `;
  const VARIABLES = {
    page: currentPage,
    sort: apiSortOptions[sort],
    searchTerm,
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
