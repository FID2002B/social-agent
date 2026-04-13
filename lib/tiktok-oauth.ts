import { loadTikTokTokens, saveTikTokTokens, type StoredTikTokTokens } from "./tiktok-tokens";

const TOKEN_URL = "https://open.tiktokapis.com/v2/oauth/token/";

export function tiktokOAuthEnv() {
  const clientKey = process.env.TIKTOK_CLIENT_KEY?.trim();
  const clientSecret = process.env.TIKTOK_CLIENT_SECRET?.trim();
  const redirectUri = process.env.TIKTOK_REDIRECT_URI?.trim();
  const scopes = process.env.TIKTOK_SCOPES?.trim() || "user.info.basic";
  return { clientKey, clientSecret, redirectUri, scopes };
}

export function tiktokAuthorizeUrl(params: {
  clientKey: string;
  redirectUri: string;
  scopes: string;
  state: string;
}): string {
  const url = new URL("https://www.tiktok.com/v2/auth/authorize/");
  url.searchParams.set("client_key", params.clientKey);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", params.scopes);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("state", params.state);
  return url.toString();
}

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  open_id?: string;
  expires_in?: number;
  refresh_expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

export async function exchangeAuthorizationCode(code: string): Promise<void> {
  const { clientKey, clientSecret, redirectUri } = tiktokOAuthEnv();
  if (!clientKey || !clientSecret || !redirectUri) {
    throw new Error("TikTok OAuth env vars are incomplete.");
  }

  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    code,
    grant_type: "authorization_code",
    redirect_uri: redirectUri,
  });

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Cache-Control": "no-cache",
    },
    body,
  });

  const data = (await res.json()) as TokenResponse;
  if (!res.ok || data.error) {
    const msg = data.error_description || data.error || res.statusText;
    throw new Error(msg || "Token exchange failed");
  }
  if (
    !data.access_token ||
    !data.refresh_token ||
    data.expires_in == null ||
    !data.open_id ||
    !data.scope
  ) {
    throw new Error("Unexpected token response from TikTok.");
  }

  await saveTikTokTokens({
    open_id: data.open_id,
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_in: data.expires_in,
    scope: data.scope,
  });
}

/** Returns a usable access token, refreshing with refresh_token when near expiry. */
export async function getValidAccessToken(): Promise<string | null> {
  const tokens = await loadTikTokTokens();
  if (!tokens?.refresh_token) return null;

  const bufferMs = 120_000;
  if (Date.now() < tokens.access_expires_at - bufferMs) {
    return tokens.access_token;
  }

  const { clientKey, clientSecret } = tiktokOAuthEnv();
  if (!clientKey || !clientSecret) return null;

  const body = new URLSearchParams({
    client_key: clientKey,
    client_secret: clientSecret,
    grant_type: "refresh_token",
    refresh_token: tokens.refresh_token,
  });

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Cache-Control": "no-cache",
    },
    body,
  });

  const data = (await res.json()) as TokenResponse;
  if (!res.ok || data.error || !data.access_token || data.expires_in == null) {
    return null;
  }

  const nextRefresh = data.refresh_token ?? tokens.refresh_token;
  const updated: StoredTikTokTokens = {
    ...tokens,
    access_token: data.access_token,
    refresh_token: nextRefresh,
    access_expires_at: Date.now() + data.expires_in * 1000,
    scope: data.scope ?? tokens.scope,
  };

  await saveTikTokTokens({
    open_id: updated.open_id,
    access_token: updated.access_token,
    refresh_token: updated.refresh_token,
    expires_in: data.expires_in,
    scope: updated.scope,
  });

  return updated.access_token;
}
