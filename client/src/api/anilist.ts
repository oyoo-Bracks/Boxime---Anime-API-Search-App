import type { AniListResponse } from "../types/anime";

type AnimeSortOption = "score" | "year" | "title";

type FetchAnimeOptions = {
  searchTerm?: string;
  page?: number;
  sortOption?: AnimeSortOption;
};

const ANILIST_API_URL = "https://graphql.anilist.co";
const REQUEST_QUERY = `
          query ($page: Int) {
            Page(page: $page, perPage: 50) {
              pageInfo {
                hasNextPage
                currentPage
              }
              media(type: ANIME, sort: SCORE_DESC) {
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
  page: 1,
};

export async function fetchAnime({
  searchTerm,
  page = 1,
  sortOption = "score",
}: FetchAnimeOptions): Promise<AniListResponse> {
  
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

      return response.json();
}
