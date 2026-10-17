export type AniListAnime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
  };
  coverImage: {
    large: string;
    extraLarge: string;
  };
  seasonYear: number | null;
  averageScore: number | null;
  genres: string[];
  description: string | null;
};

export type AniListResponse = {
  data?: {
    Page?: AniListPage;
  };
  errors?: {
    message: string;
  }[];
};

export type AnimeSortOptions = "score" | "year" | "title";

export type AniListPage = {
  pageInfo: {
    hasNextPage: boolean;
    currentPage: number;
  };
  media: AniListAnime[];
};