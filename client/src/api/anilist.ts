import type { AniListPage, AnimeSort } from "../types/anime";

const ANILIST_ENDPOINT = "https://graphql.anilist.co";
const RESULTS_PER_PAGE = 50;

const apiSortOptions: Record<AnimeSort, string> = {
  score: "SCORE_DESC",
  year: "START_DATE_DESC",
  title: "TITLE_ROMAJI",
};

type AniListResponse = {
  data?: {
    Page?: AniListPage;
  };
  errors?: {
    message: string;
  }[];
};

export async function fetchAnimePage(
  page: number,
  sort: AnimeSort,
  searchTerm: string | null = null,
): Promise<AniListPage> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: `
        query ($page: Int, $sort: [MediaSort], $searchTerm: String) {
          Page(page: $page, perPage: ${RESULTS_PER_PAGE}) {
            pageInfo {
              hasNextPage
              currentPage
            }
            media(type: ANIME, sort: $sort, search: $searchTerm) {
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
              startDate {
                year
                month
                day
              }
              averageScore
              genres
              description(asHtml: false)
            }
          }
        }
      `,
      variables: {
        page,
        sort: apiSortOptions[sort],
        searchTerm,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`AniList request failed: ${response.status}`);
  }

  const result: AniListResponse = await response.json();
  const resultPage = result.data?.Page;

  if (result.errors || !resultPage) {
    throw new Error(result.errors?.[0]?.message ?? "AniList returned no data.");
  }

  return resultPage;
}
