export type MockNote = {
  id: number;
  text: string;
  animeTitle?: string;
};

export const mockNotes: MockNote[] = [
  {
    id: 1,
    text: "Rewatch the first episode and notice how the music sets the mood.",
    animeTitle: "Cowboy Bebop",
  },
  {
    id: 2,
    text: "Look for a new series to watch during the weekend.",
  },
  {
    id: 3,
    text: "Continue from the episode where the party reaches the northern lands.",
    animeTitle: "Frieren: Beyond Journey's End",
  },
];
