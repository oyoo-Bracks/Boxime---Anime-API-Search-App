import type { User } from "../api/auth.ts";
import { Link } from "react-router";
import boximeIcon from "../assets/boxime-icon.svg";
import "../styles/boximeHeader.css";
import { useRef, useState, useEffect } from "react";
import Dialog from "./Dialog";
import { useWatchlistContext } from "../context/watchlist/useWatchlistContext";
import { useAnimeContext } from "../context/anime/useAnimeContext.ts";
import { useNotificationContext } from "../context/notification/useNotificationContext";

type BoximeHeaderProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
  onLogout?: () => Promise<void>;
  onPage?: "watchlist" | "home";
};

export function BoximeHeader({
  currentUser,
  isCheckingSession,
  onLogout,
  onPage,
}: BoximeHeaderProps) {
  const logoutDialogRef = useRef<HTMLDialogElement>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const { search:watchlistSearch, handleDisplayedStatusChange } = useWatchlistContext();
  const {search:discoverySearch} = useAnimeContext();
  const { showNotification } = useNotificationContext();

  const accountMenuRef = useRef<HTMLDetailsElement>(null);

  function openLogoutDialog() {
    logoutDialogRef.current?.showModal();
  }

  function closeLogoutDialog() {
    logoutDialogRef.current?.close();
  }

  useEffect(() => {
    //closes the account-menu-panel when clicking outside of it
    function handleOutsideClick(event: MouseEvent) {
      const accountMenu = accountMenuRef.current;

      if (accountMenu && !accountMenu.contains(event.target as Node)) {
        accountMenu.open = false;
      }
    }

    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

  async function handleLogout() {
    setLogoutError("");
    if (!onLogout || isLoggingOut) return;

    setIsLoggingOut(true);


    try {
      await onLogout();
      watchlistSearch.resetSearch(); 
      discoverySearch.resetSearch();
      handleDisplayedStatusChange("all");
      closeLogoutDialog();
      showNotification("Logged out successfully.", "success");
    } catch (error) {
      console.error("Error logging out:", error);
      setLogoutError(
        error instanceof Error ? error.message : "Could not log out.",
      );
      showNotification("Could not log out.", "error");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Boxime Home">
        <img className="brand-icon" src={boximeIcon} alt="Boxime Logo" />
        <span className="brand-text">Boxime</span>
      </Link>

      <div className="header-center">
        {currentUser && !isCheckingSession ? (
          <span className="header-greeting">Hi, {currentUser.displayName}</span>
        ) : (
          <span className="header-greeting">Hi, Guest</span>
        )}

        <nav className="main-nav" aria-label="Main navigation">
          {onPage === "home" ? (
            <Link className="nav-watchlist" to="/watchlist">
              My List
            </Link>
          ) : (
            <Link className="nav-home" to="/">
              Home
            </Link>
          )}

          <details ref={accountMenuRef} className="account-menu">
            <summary>My Account</summary>
            <div className="account-menu-panel">
              {isCheckingSession ? (
                <span>Checking your account...</span>
              ) : currentUser ? (
                <>
                  <span>{currentUser.displayName}</span>
                  <span>{currentUser.email}</span>
                </>
              ) : (
                <>
                  <span>Sign in to view your account.</span>
                  <Link to="/signup">Create account</Link>
                </>
              )}
            </div>
          </details>
          {onPage === "home" ? <a href="#about">About</a> : null}
        </nav>
      </div>

      <div className="header-account-action">
        {isCheckingSession ? (
          <span className="sign-in">Checking your account...</span>
        ) : currentUser ? (
          <button
            type="button"
            className="log-out-button"
            onClick={openLogoutDialog}
          >
            Log out
          </button>
        ) : (
          <Link
            className="sign-in-button"
            to="/login"
            state={{
              from: onPage === "watchlist" ? "/watchlist" : "/",
            }}
          >
            Sign in
          </Link>
        )}
      </div>

      <Dialog
        dialogRef={logoutDialogRef}
        onClose={closeLogoutDialog}
        showCloseButton={false}
        className="logout-dialog"
      >
        <h2>Log out</h2>

        <p>Are you sure you want to log out of your Boxime account?</p>

        <div className="dialog-error-and-actions-container">
          <div className="log-out-dialog-error-container">
            {logoutError && (
              <p className="error" role="alert">
                Error: {logoutError}
              </p>
            )}
          </div>

          <div className="dialog-actions">
            <button
              className="logout-dialog-cancel-button"
              type="button"
              onClick={closeLogoutDialog}
              disabled={isLoggingOut}
            >
              Cancel
            </button>

            <button
              className="logout-dialog-confirm-button"
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
            >
              {isLoggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      </Dialog>
    </header>
  );
}
