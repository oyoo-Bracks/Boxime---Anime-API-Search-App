import type { SubmitEvent } from "react";
import {baseLAN_url} from "../api/auth";

type SignUpFormProps = {
  onSignupSuccess?: () => Promise<void>;
  onCancel?: () => void;
  isSubmitting: boolean;
  setErrorMessage: (message: string) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setSuccessMessage: (message: string) => void;
};

export function SignUpForm({
  onSignupSuccess,
  onCancel,
  isSubmitting,
  setErrorMessage,
  setIsSubmitting,
  setSuccessMessage,
}: SignUpFormProps) {
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);
    const signupData = {
      displayName: formData.get("displayName")?.toString() ?? "",
      username: formData.get("username")?.toString() ?? "",
      email: formData.get("email")?.toString() ?? "",
      password: formData.get("password")?.toString() ?? "",
    };

    try {
      setIsSubmitting(true);
      const response = await fetch(`${baseLAN_url}:3000/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(signupData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Could not create account.");
      }

      setSuccessMessage("Account created successfully!");

      console.log("Signup successful:", result.user);

      await onSignupSuccess?.();
    } catch (error) {
      console.error("Signup failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not create account.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <form onSubmit={handleSubmit} className="signup-form">
      <h1>Sign Up</h1>

      <label htmlFor="displayName">Display name</label>
      <input
        id="displayName"
        name="displayName"
        type="text"
        required
        maxLength={40}
      />

      <label htmlFor="username">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        required
        minLength={3}
        maxLength={24}
        pattern="[A-Za-z0-9_]+"
      />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
      />

      <div className="form-button-container">
        <button
          className="form-submit-button"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
        <button className="form-cancel-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
