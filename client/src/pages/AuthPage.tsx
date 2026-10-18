import { Link } from "react-router";
import { LogInForm } from "../components/LogInForm.tsx";
import { SignUpForm } from "../components/SignUpForm.tsx";
import "../styles/authPage.css";

type AuthPageProps = {
  mode: "login" | "signup";
};

export function AuthPage({ mode }: AuthPageProps) {
  const isLogin = mode === "login";

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          Boxime
        </Link>

        <h1>{isLogin ? "Welcome back" : "Join Boxime"}</h1>

        {isLogin ? <LogInForm /> : <SignUpForm />}

        <p className="auth-switch">
          {isLogin ? "New to Boxime?" : "Already have an account?"}{" "}
          <Link to={isLogin ? "/signup" : "/login"}>
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>
      </section>
    </main>
  );
}