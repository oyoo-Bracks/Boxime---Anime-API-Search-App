import type { SubmitEvent } from "react";
import {baseLAN_url} from "../api/auth";

type LogInFormProps = {
  onLoginSuccess?: () => Promise<void>;
  onCancel?: () => void;
  isSubmitting: boolean;
  setErrorMessage: (message: string) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setSuccessMessage: (message: string) => void;
};

export function LogInForm({
  onLoginSuccess,
  onCancel,
  isSubmitting,
  setErrorMessage,
  setIsSubmitting,
  setSuccessMessage,
}: LogInFormProps) {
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
      const response = await fetch(`${baseLAN_url}:3000/api/auth/login`, {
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
      <h1>Log In</h1>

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

      <div className="form-button-container">
       
        <button className="form-submit-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Logging in..." : "Log In"}
        </button>
         <button className="form-cancel-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
