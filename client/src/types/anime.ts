export type AnimeSort = "score" | "year" | "title";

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
  startDate: {
    year: number | null;
    month: number | null;
    day: number | null;
  } | null;
  averageScore: number | null;
  genres: string[];
  description: string | null;
};

export type AniListPage = {
  pageInfo: {
    hasNextPage: boolean;
    currentPage: number;
  };
  media: AniListAnime[];
};
