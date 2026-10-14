import type { AniListResponse } from "../types/anime";

export async function searchAnime(
  searchTerm: string,
): Promise<AniListResponse> {
  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      query: `
          query ($searchTerm: String) {
            Page(perPage: 10) {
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
      },
    }),
  });
  

  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status} ${response.statusText}`);
  }

  return await response.json();
}
