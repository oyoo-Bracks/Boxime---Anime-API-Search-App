import { Link } from "react-router";
import type { User } from "../api/auth.ts";

type WatchlistPageProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
};

export function WatchlistPage({
  currentUser,
  isCheckingSession,
}: WatchlistPageProps) {
  return (
    <main>
      <h1>My Watchlist</h1>

      {isCheckingSession ? (
        <p>Checking session...</p>
      ) : currentUser ? (
        <p>Your saved anime will appear here.</p>
      ) : (
        <p>
          <Link to="/login">Log in</Link> to view your watchlist.
        </p>
      )}

      <Link to="/">Back to discovery</Link>
    </main>
  );
}
