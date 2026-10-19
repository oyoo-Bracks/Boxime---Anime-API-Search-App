export async function addAnimeToWatchlist(animeId: number): Promise<void> {
  const response = await fetch("http://localhost:3000/api/watchlist", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ animeId }),
  });

  const result: { message?: string } = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? "Could not add anime to your list.");
  }
}