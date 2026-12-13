import type { WatchlistEntry } from "../api/watchlist";
import type { AniListAnime } from "../types/anime";

const mockTitles = [
  "Cowboy Bebop",
  "Fullmetal Alchemist: Brotherhood",
  "Attack on Titan",
  "Frieren: Beyond Journey's End",
  "Demon Slayer",
  "Steins;Gate",
  "Hunter x Hunter",
  "Death Note",
  "Jujutsu Kaisen",
  "One Piece",
  "Naruto: Shippuden",
  "Mob Psycho 100",
  "Violet Evergarden",
  "Your Name",
  "Haikyu!!",
  "Spy x Family",
  "Vinland Saga",
  "Chainsaw Man",
  "My Hero Academia",
  "Code Geass: Lelouch of the Rebellion",
  "A Silent Voice",
  "Made in Abyss",
  "The Apothecary Diaries",
  "Dungeon Meshi",
  "Kaguya-sama: Love Is War",
  "Neon Genesis Evangelion",
  "Bocchi the Rock!",
  "Blue Lock",
  "The Promised Neverland",
  "Your Lie in April",
  "The Tatami Galaxy",
  "Samurai Champloo",
  "Odd Taxi",
  "Psycho-Pass",
  "Re:ZERO -Starting Life in Another World-",
  "The Disastrous Life of Saiki K.",
  "March Comes in Like a Lion",
  "Mushoku Tensei: Jobless Reincarnation",
  "Oshi no Ko",
  "The Ancient Magus' Bride",
  "A Place Further Than the Universe",
  "Hyouka",
  "Perfect Blue",
  "Princess Mononoke",
  "Gurren Lagann",
  "Dragon Ball Z",
  "Black Clover",
  "JoJo's Bizarre Adventure",
  "The Dangers in My Heart",
  "Sound! Euphonium",
];

const posterColors = ["#011936", "#465362", "#263e55", "#18334b", "#344557"];

function createMockPoster(index: number) {
  const color = posterColors[index % posterColors.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><rect width="300" height="450" fill="${color}"/><circle cx="150" cy="175" r="86" fill="#C2EABD" fill-opacity=".12"/><circle cx="150" cy="175" r="58" fill="none" stroke="#C2EABD" stroke-opacity=".55" stroke-width="2"/><text x="150" y="170" fill="#C2EABD" font-family="Arial,sans-serif" font-size="20" font-weight="700" text-anchor="middle">BOXIME</text><text x="150" y="200" fill="#F9DC5C" font-family="Arial,sans-serif" font-size="12" letter-spacing="3" text-anchor="middle">DEMO POSTER</text><path d="M0 350 300 260v190H0z" fill="#ED254E" fill-opacity=".22"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const mockAnime: AniListAnime[] = mockTitles.map((title, index) => ({
  id: 900001 + index,
  title: { romaji: title, english: title },
  coverImage: {
    large: createMockPoster(index),
    extraLarge: createMockPoster(index),
  },
  seasonYear: 2025 - (index % 24),
  averageScore: 70 + ((index * 7) % 30),
  trending: 1000 - index * 13,
  genres: [
    ["Action", "Adventure", "Fantasy"],
    ["Drama", "Mystery", "Supernatural"],
    ["Comedy", "Romance", "Slice of Life"],
    ["Sci-Fi", "Drama", "Thriller"],
  ][index % 4],
  description: `This is sample synopsis text for ${title}. It gives the details modal realistic content while Boxime is using local demo data.`,
  episodes: 12 + ((index * 5) % 38),
}));

type MockWatchlistEntry = WatchlistEntry & { updated_at: string };

export const mockWatchlistEntries: MockWatchlistEntry[] = [
  {
    anime_id: 900001,
    status: "COMPLETED",
    progress: 26,
    added_at: "2026-09-01T08:00:00Z",
    updated_at: "2026-10-13T10:00:00Z",
  },
  {
    anime_id: 900002,
    status: "WATCHING",
    progress: 18,
    added_at: "2026-09-03T08:00:00Z",
    updated_at: "2026-10-18T12:30:00Z",
  },
  {
    anime_id: 900003,
    status: "PLANNING",
    progress: 0,
    added_at: "2026-09-05T08:00:00Z",
    updated_at: "2026-10-10T09:15:00Z",
  },
  {
    anime_id: 900004,
    status: "WATCHING",
    progress: 7,
    added_at: "2026-09-07T08:00:00Z",
    updated_at: "2026-10-21T07:45:00Z",
  },
  {
    anime_id: 900005,
    status: "PAUSED",
    progress: 12,
    added_at: "2026-09-09T08:00:00Z",
    updated_at: "2026-10-15T18:20:00Z",
  },
  {
    anime_id: 900006,
    status: "COMPLETED",
    progress: 24,
    added_at: "2026-09-11T08:00:00Z",
    updated_at: "2026-10-11T16:00:00Z",
  },
  {
    anime_id: 900007,
    status: "DROPPED",
    progress: 9,
    added_at: "2026-09-13T08:00:00Z",
    updated_at: "2026-10-08T14:00:00Z",
  },
  {
    anime_id: 900008,
    status: "WATCHING",
    progress: 5,
    added_at: "2026-09-15T08:00:00Z",
    updated_at: "2026-10-19T20:10:00Z",
  },
  {
    anime_id: 900009,
    status: "PLANNING",
    progress: 0,
    added_at: "2026-09-17T08:00:00Z",
    updated_at: "2026-10-09T11:30:00Z",
  },
  {
    anime_id: 900010,
    status: "WATCHING",
    progress: 42,
    added_at: "2026-09-19T08:00:00Z",
    updated_at: "2026-10-17T06:40:00Z",
  },
];
