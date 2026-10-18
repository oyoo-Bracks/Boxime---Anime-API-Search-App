export type User = {
  id: number;
  username: string;
  displayName: string;
  email: string;
};

type CurrentUserResponse = {
  user: User;
};

export async function getCurrentUser(): Promise<User | null> {
  const response = await fetch("http://localhost:3000/api/auth/me", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  const result: CurrentUserResponse & { message?: string } =
    await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? "Could not check the signed-in user.");
  }

  return result.user;
}

export async function logOut(): Promise<void> {
  const response = await fetch("http://localhost:3000/api/auth/logout", {
    method: "POST",
    credentials: "include",
  });

  const result: { message?: string } = await response.json();

  if (!response.ok) {
    throw new Error(result.message ?? "Could not log out.");
  }
}