export type AniListAnime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string | null;
    extraLarge: string | null;
  };
  seasonYear: number | null;
  weightedScore: number | null;
  trending: number | null;
  genres: string[] | null;
  description: string | null;
  episodes: number | null;
  bannerImage: string | null;
  status: string | null;
  nextAiringEpisode: {
};

export type AniListResponse = {
  data?: {
    Page?: AniListPage;
  };
  errors?: {
    message: string;
  }[];
};

export type AnimeSortOptions = "score" | "year" | "title" | "trending";

export type AniListPage = {
  pageInfo: {
    hasNextPage: boolean;
    currentPage: number;
  };
  media: AniListAnime[];
};
