import { useState } from "react";
import type { SubmitEvent } from "react";

type LogInFormProps = {
  onLoginSuccess?: () => Promise<void>;
};

export function LogInForm({ onLoginSuccess }: LogInFormProps) {
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData(event.currentTarget);
    const logInData = {
      username: formData.get("username")?.toString() ?? "",
      password: formData.get("password")?.toString() ?? "",
    };

    try {
      setIsSubmitting(true);
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(logInData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Could not log in.");
      }

      setSuccessMessage("Logged in successfully!");

      await onLoginSuccess?.();

      console.log("Login successful:", result.user);
    } catch (error) {
      console.error("Login failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not log in.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h2>Log In</h2>

      <label htmlFor="login-username">Username</label>
      <input
        id="login-username"
        name="username"
        type="text"
        autoComplete="username"
        required
      />

      <label htmlFor="login-password">Password</label>
      <input
        id="login-password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />

      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Logging in..." : "Log In"}
      </button>
      {successMessage && <p role="status">{successMessage}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </form>
  );
}
