import type { User } from "../api/auth.ts";
import { Link } from "react-router";
import boximeIcon from "../assets/boxime-icon.svg";
import "../styles/boximeHeader.css";


type BoximeHeaderProps = {
  currentUser: User | null;
  isCheckingSession: boolean;
  onLogout?: () => Promise<void>;
};

export function BoximeHeader({ currentUser, isCheckingSession, onLogout }: BoximeHeaderProps) {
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
          <Link className="nav-watchlist" to="/watchlist">
            My List
          </Link>
          <details className="account-menu">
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
          <a href="#about">About</a>
        </nav>
      </div>

      <div className="header-account-action">
        {isCheckingSession ? (
          <span className="sign-in">Checking your account...</span>
        ) : currentUser ? (
          <button
            type="button"
            className="log-out-button"
            onClick={() => void onLogout?.()}
          >
            Log out
          </button>
        ) : (
          <Link className="sign-in-button" to="/login">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
