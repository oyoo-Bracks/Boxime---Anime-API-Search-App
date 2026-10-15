import type { AniListResponse } from "../types/anime";

type FetchAnimeBasedOnSortOptionProps = {
  sortOption: string;
  currentPage: number;
};


export async function fetchSearchedAnime(
  searchTerm: string,
  page = 1,
): Promise<AniListResponse> {
  console.log(`Fetching searched anime for term: ${searchTerm}, page: ${page}`);
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: `
          query ($searchTerm: String, $page: Int) {
            Page(page: $page, perPage: 50) {
              pageInfo {
                currentPage
                hasNextPage
              }
              media(search: $searchTerm, type: ANIME) {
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
        `,
      variables: {
        searchTerm,
        page,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}

export async function fetchAnimeBasedOnSortOption({ sortOption, currentPage }: FetchAnimeBasedOnSortOptionProps): Promise<AniListResponse> {
  console.log("Fetching anime based on sort option...");
  const response = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          variables: { page: 1 },
          query: `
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
        `,
        }),
      });
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
  }
  return await response.json();

}
