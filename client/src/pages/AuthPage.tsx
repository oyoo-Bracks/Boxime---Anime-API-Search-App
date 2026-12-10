import { LogInForm } from "../components/LogInForm.tsx";
import { SignUpForm } from "../components/SignUpForm.tsx";
import "../styles/authPage.css";
import { Link, useLocation, useNavigate } from "react-router";
import boximeIcon from "../assets/boxime-icon.svg";
import { useState } from "react";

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
  const navigate = useNavigate();
  const from = location.state?.from;

  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  function handleCancel() {
    navigate(from ?? "/", { replace: true });
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link to="/" className="auth-brand brand" aria-label="Boxime Home">
          <img className="brand-icon" src={boximeIcon} alt="Boxime Logo" />
          <span className="brand-text">Boxime</span>
        </Link>

        {isLogin ? (
          <LogInForm
            onLoginSuccess={onLoginSuccess}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
            setErrorMessage={setErrorMessage}
            setIsSubmitting={setIsSubmitting}
            setSuccessMessage={setSuccessMessage}
          />
        ) : (
          <SignUpForm
            isSubmitting={isSubmitting}
            setErrorMessage={setErrorMessage}
            setIsSubmitting={setIsSubmitting}
            setSuccessMessage={setSuccessMessage}
            onSignupSuccess={onSignupSuccess}
            onCancel={handleCancel}
          />
        )}

        <p className="auth-switch">
          {isLogin ? "New to Boxime?" : "Already have an account?"}{" "}
          <Link onClick={() => {setErrorMessage(""); setSuccessMessage("");}} to={isLogin ? "/signup" : "/login"} state={location.state}>
            {isLogin ? "Create an account" : "Log in"}
          </Link>
        </p>

        <div className="form-message-container">
          {successMessage && <p role="status">{successMessage}</p>}
          {errorMessage && <p role="alert">{errorMessage}</p>}
        </div>
      </section>
    </main>
  );
}
