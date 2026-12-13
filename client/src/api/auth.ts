
import { readApiResponse } from "./readApiResponse";

export type User = {
  id: number;
  username: string;
  displayName: string;
  email: string;
};

type CurrentUserResponse = {
  user: User;
  message?: string;
};

type AuthResponse = {
  message?: string;
};


export const AUTH_API_URL = "/api/auth";

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch(`${AUTH_API_URL}/me`, {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  const result = await readApiResponse<CurrentUserResponse>(response);

  if (!response.ok) {
    throw new Error(result.message ?? "Could not check the signed-in user.");
  }

  return result.user;
}

export async function logOut(): Promise<void> {
  const response = await fetch(`${AUTH_API_URL}/logout`, {
    method: "POST",
    credentials: "include",
  });

  const result = await readApiResponse<AuthResponse>(response);

  if (!response.ok) {
    throw new Error(result.message ?? "Could not log out.");
  }
}
