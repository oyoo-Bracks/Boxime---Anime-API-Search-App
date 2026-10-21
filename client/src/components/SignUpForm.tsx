import type { SubmitEvent } from "react";
import { useState } from "react";

export function SignUpForm() {
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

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
      const response = await fetch("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(signupData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message ?? "Could not create account.");
      }

      setSuccessMessage("Account created successfully!");

      console.log("Signup successful:", result.user);
    } catch (error) {
      console.error("Signup failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not create account.",
      );
    }
  }
  return (
    <form onSubmit={handleSubmit} className="signup-form">
      <h2>Sign Up</h2>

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

      <button type="submit">Create account</button>
      {successMessage && <p role="status">{successMessage}</p>}
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </form>
  );
}
