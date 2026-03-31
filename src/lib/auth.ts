import { AUTH_URL, AUTH_KEY, AUTH_EMAIL, AUTH_PASSWORD } from "@/lib/constants";

interface TokenCache {
  value: string;
  expiresAt: number;
}

let cachedToken: TokenCache | null = null;

/**
 * Returns a valid access token, re-authenticating automatically
 * when the cached token is expired or missing. Credentials are read from
 * AUTH_EMAIL and AUTH_PASSWORD environment variables.
 */
export async function getServerToken(): Promise<string> {
  // Return cached token if it's still valid (with a 30s buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 30_000) {
    return cachedToken.value;
  }

  if (!AUTH_EMAIL || !AUTH_PASSWORD) {
    throw new Error(
      "Missing AUTH_EMAIL or AUTH_PASSWORD environment variables",
    );
  }

  const res = await fetch(`${AUTH_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Apikey: AUTH_KEY,
    },
    body: JSON.stringify({
      email: AUTH_EMAIL,
      password: AUTH_PASSWORD,
      gotrue_meta_security: {},
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.error_description ?? "Failed to authenticate");
  }

  const data = await res.json();

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };

  return cachedToken.value;
}
