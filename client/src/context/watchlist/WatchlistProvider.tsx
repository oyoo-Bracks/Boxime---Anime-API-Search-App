import type { ReactNode } from "react";
import { WatchlistContext } from "./WatchlistContext";
import { useWatchlist } from "../../hooks/useWatchlist";

type WatchlistProviderProps = {
  children: ReactNode;
  userId: number | null;
};

export function WatchlistProvider({
  children,
  userId,
}: WatchlistProviderProps) {
  const watchlistData = useWatchlist(userId);

  return (
    <WatchlistContext.Provider value={watchlistData}>
      {children}
    </WatchlistContext.Provider>
  );
}