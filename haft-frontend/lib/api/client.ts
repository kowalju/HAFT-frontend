let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function refreshAccessToken(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST" });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    return true;
  } catch {
    return false;
  }
}

let refreshPromise: Promise<boolean> | null = null;
function refreshOnce() {
  refreshPromise ??= refreshAccessToken().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

function send(path: string, options: RequestInit) {
  const headers = new Headers(options.headers);

  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  return fetch(path, { ...options, headers });
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const hadToken = accessToken !== null;
  let res = await send(path, options);

  if (
    hadToken &&
    (res.status === 401 || res.status === 403) &&
    !path.startsWith("/api/auth/") &&
    (await refreshOnce())
  ) {
    res = await send(path, options);
  }

  if (!res.ok) {
    let message = "Coś poszło nie tak. Spróbuj ponownie.";
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

function expiresSoon(token: string) {
  const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const { exp } = JSON.parse(atob(payload));
  return exp * 1000 < Date.now() + 30_000;
}

export async function getFreshAccessToken(): Promise<string | null> {
  if (accessToken && !expiresSoon(accessToken)) return accessToken;
  await refreshOnce();
  return accessToken;
}