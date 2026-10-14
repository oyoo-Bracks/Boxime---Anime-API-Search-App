import type { AniListResponse } from "../types/anime";

export async function searchAnime(
  searchTerm: string,
  page = 1,
): Promise<AniListResponse> {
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
