import { LogInForm } from "../components/LogInForm.tsx";
import { SignUpForm } from "../components/SignUpForm.tsx";
import "../styles/authPage.css";
import { Link, useLocation } from "react-router";

type AuthPageProps = {
  mode: "login" | "signup";
  onLoginSuccess?: () => Promise<void>;
  onSignupSuccess?: () => Promise<void>;
};

export function AuthPage({
  mode,
  onLoginSuccess,
  onSignupSuccess,
}: AuthPageProps) {
  const isLogin = mode === "login";
  const location = useLocation();

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          Boxime
        </Link>

        <h1>{isLogin ? "Welcome back" : "Join Boxime"}</h1>

        {isLogin ? (
          <LogInForm onLoginSuccess={onLoginSuccess} />
        ) : (
          <SignUpForm onSignupSuccess={onSignupSuccess} />
        )}

        <p className="auth-switch">
          {isLogin ? "New to Boxime?" : "Already have an account?"}{" "}
          <Link to={isLogin ? "/signup" : "/login"} state={location.state}>
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </section>
    </main>
  );
}
