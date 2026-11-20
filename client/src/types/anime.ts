export type AniListAnimeRelation = {
  id: number;
  format?: string | null;
  title: {
    romaji: string | null;
    english: string | null;
  };
  coverImage: {
    large: string | null;
  };
};

export type AniListAnime = {
  id: number;
  title: {
    romaji: string;
    english: string | null;
    native?: string | null;
  };
  coverImage: {
    large: string | null;
    extraLarge: string | null;
    color?: string | null;
    medium?: string | null;
  };
  seasonYear: number | null;
  averageScore: number | null;
  trending: number | null;
  genres: string[] | null;
  description: string | null;
  episodes: number | null;

  // Additional anime details
  format?: string | null;
  status?: string | null;
  duration?: number | null;
  bannerImage?: string | null;
  meanScore?: number | null;
  popularity?: number | null;
  season?: string | null;

  startDate?: {
    year: number | null;
    month: number | null;
    day: number | null;
  } | null;

  endDate?: {
    year: number | null;
    month: number | null;
    day: number | null;
  } | null;

  nextAiringEpisode?: {
    episode: number;
    airingAt: number;
    timeUntilAiring: number;
  } | null;

  airingSchedule?: {
    nodes: {
      episode: number;
      airingAt: number;
      timeUntilAiring: number;
    }[];
  };

  trailer?: {
    id: string | null;
    site: string | null;
    thumbnail: string | null;
  } | null;

  relations?: {
    edges: {
      relationType: string;
      node: {
        id: number;
        type: string;
        format: string | null;
        title: {
          romaji: string | null;
          english: string | null;
        };
        coverImage: {
          large: string | null;
        };
      };
    }[];
  };

  characters?: {
    edges: {
      role: string;
      node: {
        id: number;
        name: {
          full: string | null;
          native?: string | null;
        };
        image: {
          large: string | null;
        };
        description?: string | null;
      };
      voiceActors: {
        id: number;
        name: {
          full: string | null;
        };
        image: {
          large: string | null;
        };
      }[];
    }[];
    pageInfo: {
      hasNextPage: boolean;
    };
  };

  studios?: {
    edges: {
      isMain: boolean;
      node: {
        id: number;
        name: string;
      };
    }[];
  };
};

export type AniListResponse = {
  data?: {
    Page?: AniListPage;
  };
  errors?: {
    message: string;
  }[];
};

export type BoximeSortOptions = "score" | "year" | "title" | "trending";
export type WatchlistSortOptions = BoximeSortOptions | "recentlyAdded" | "recentlyUpdated";

export type BoximeFormatOptions =
  | "series"
  | "movie"
  | "ova"
  | "ona"
  | "special"
  | "tv_short";

export type AniListPage = {
  pageInfo: {
    hasNextPage: boolean;
    currentPage: number;
  };
  media: AniListAnime[];
};

export const BoximeAiringStatusLabel: Record<
  NonNullable<AniListAnime["status"]>,
  string
> = {
  RELEASING: "Airing",
  FINISHED: "Finished",
  NOT_YET_RELEASED: "Not Yet Aired",
  CANCELLED: "Cancelled",
  HIATUS: "On Hiatus",
};

export const BoximeFormatLabel: Record<
  NonNullable<AniListAnime["format"]>,
  string
> = {
  TV: "Series",
  TV_SHORT: "TV Short",
  MOVIE: "Movie",
  SPECIAL: "Special",
  OVA: "OVA",
  ONA: "ONA",
  MUSIC: "Music",
  MANGA: "Manga",
  NOVEL: "Novel",
  ONE_SHOT: "One Shot",
};

export type AniListInitialData = {
  page: AniListPage;
  genres: string[];
};
