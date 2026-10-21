import type { AniListAnime } from "../types/anime";

// Sample records use real AniList IDs so watchlist entries can still refer to
// actual titles when the API is available again. Empty poster URLs use the
// app's existing poster fallback.
export const mockAnime: AniListAnime[] = [
  {
    id: 1,
    title: { romaji: "Cowboy Bebop", english: "Cowboy Bebop" },
    coverImage: { large: "", extraLarge: "" },
    seasonYear: 1998,
    averageScore: 86,
    trending: 20,
    genres: ["Action", "Adventure", "Drama"],
    description:
      "A crew of bounty hunters travels through space, taking on dangerous jobs while their pasts catch up with them.",
    episodes: 26,
  },
  {
    id: 5114,
    title: {
      romaji: "Hagane no Renkinjutsushi: Fullmetal Alchemist",
      english: "Fullmetal Alchemist: Brotherhood",
    },
    coverImage: { large: "", extraLarge: "" },
    seasonYear: 2009,
    averageScore: 91,
    trending: 35,
    genres: ["Action", "Adventure", "Drama"],
    description:
      "Two brothers search for the Philosopher's Stone after a failed alchemical experiment changes their lives.",
    episodes: 64,
  },
  {
    id: 16498,
    title: { romaji: "Shingeki no Kyojin", english: "Attack on Titan" },
    coverImage: { large: "", extraLarge: "" },
    seasonYear: 2013,
    averageScore: 84,
    trending: 60,
    genres: ["Action", "Drama", "Fantasy"],
    description:
      "Humanity fights for survival behind enormous walls that protect them from gigantic creatures.",
    episodes: 25,
  },
  {
    id: 154587,
    title: { romaji: "Sousou no Frieren", english: "Frieren: Beyond Journey's End" },
    coverImage: { large: "", extraLarge: "" },
    seasonYear: 2023,
    averageScore: 96,
    trending: 80,
    genres: ["Adventure", "Drama", "Fantasy"],
    description:
      "After a heroic party's journey ends, the elven mage Frieren begins a new journey to understand the people she once traveled with.",
    episodes: 28,
  },
  {
    id: 101922,
    title: { romaji: "Kimetsu no Yaiba", english: "Demon Slayer" },
    coverImage: { large: "", extraLarge: "" },
    seasonYear: 2019,
    averageScore: 83,
    trending: 50,
    genres: ["Action", "Adventure", "Fantasy"],
    description:
      "Tanjiro joins the Demon Slayer Corps and searches for a way to restore his sister after his family is attacked.",
    episodes: 26,
  },
];
