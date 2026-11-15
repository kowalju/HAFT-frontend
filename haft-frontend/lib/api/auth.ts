import { apiFetch, setAccessToken } from "./client";

type TokenResponse = { accessToken: string };

export async function register(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  return apiFetch<{ message: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function login(email: string, password: string) {
  const { accessToken } = await apiFetch<TokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAccessToken(accessToken);
  return accessToken;
}


export async function refresh() {
  const { accessToken } = await apiFetch<TokenResponse>("/api/auth/refresh", {
    method: "POST",
  });
  setAccessToken(accessToken);
  return accessToken;
}

export async function logout() {
  try {
    await apiFetch<void>("/api/auth/logout", { method: "POST" });
  } finally {
    setAccessToken(null);
  }
}