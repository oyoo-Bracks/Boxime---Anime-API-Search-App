import { Route, Routes, useNavigate, useLocation } from "react-router";
import { AuthPage } from "./pages/AuthPage.tsx";
import { DiscoveryPage } from "./pages/DiscoveryPage.tsx";
import { WatchlistPage } from "./pages/WatchlistPage.tsx";
import { useEffect, useState } from "react";
import { getCurrentUser, type User, logOut } from "./api/auth.ts";
import { WatchlistProvider } from "./context/watchlist/WatchlistProvider";
import { FavoritesProvider } from "./context/favorites/FavoritesProvider";
import { NotesProvider } from "./context/notes/NotesProvider";
import { Notifications } from "./components/Notification";

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function checkCurrentUser() {
      try {
        const user = await getCurrentUser();
        setCurrentUser(user);
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        setIsCheckingSession(false);
      }
    }

    checkCurrentUser();
  }, []);

  async function handleLoginSuccess() {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
      const from = location.state?.from || "/";
      navigate(from);
    } catch (error) {
      console.error("Could not load account after login:", error);
    }
  }

  async function handleSignupSuccess() {
    try {
      const user = await getCurrentUser();
      setCurrentUser(user);
      const from = location.state?.from || "/";
      navigate(from);
      console.log("Signup successful: navigating to home page");
    } catch (error) {
      console.error("Could not load account after signup:", error);
    }
  }

  async function handleLogout() {
    try {
      await logOut();
      setCurrentUser(null);
    } catch (error) {
      console.error("Could not log out:", error);
      throw error;
    }
  }

  return (
    <WatchlistProvider
      userId={currentUser?.id ?? null}
    >
      <FavoritesProvider userId={currentUser?.id ?? null}>
        <NotesProvider userId={currentUser?.id ?? null}>
          <Notifications />
          <Routes>
            <Route
              path="/"
              element={
                <DiscoveryPage
                  currentUser={currentUser}
                  isCheckingSession={isCheckingSession}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/watchlist"
              element={
                <WatchlistPage
                  currentUser={currentUser}
                  isCheckingSession={isCheckingSession}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/login"
              element={
                <AuthPage mode="login" onLoginSuccess={handleLoginSuccess} />
              }
            />
            <Route
              path="/signup"
              element={
                <AuthPage mode="signup" onSignupSuccess={handleSignupSuccess} />
              }
            />
          </Routes>
        </NotesProvider>
      </FavoritesProvider>
    </WatchlistProvider>
  );
}

export default App;
