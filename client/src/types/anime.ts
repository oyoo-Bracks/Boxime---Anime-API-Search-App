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
    Page: {
      pageInfo: {
        hasNextPage: boolean;
        currentPage: number;
      };
      media: AniListAnime[];
    };
  };
  errors?: {
    message: string;
  }[];
};