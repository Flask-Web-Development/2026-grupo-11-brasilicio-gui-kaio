export const SUAP_AUTHORIZATION_URL = "https://suap.ifrn.edu.br/o/authorize/";
export const SUAP_TOKEN_URL = "https://suap.ifrn.edu.br/o/token/";
export const SUAP_USERINFO_URL = "https://suap.ifrn.edu.br/api/rh/eu/";
export const SUAP_SCOPE = "identificacao email";

export function getOAuthConfig() {
  const clientId = process.env.OAUTH2_CLIENT_ID;
  const clientSecret = process.env.OAUTH2_CLIENT_SECRET;
  const redirectUri = process.env.OAUTH2_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error("OAuth environment variables are not configured");
  }

  return { clientId, clientSecret, redirectUri };
}

type SuapProfile = Record<string, unknown>;

export function buildAuthorizationUrl(state: string) {
  const { clientId, redirectUri } = getOAuthConfig();
  const url = new URL(SUAP_AUTHORIZATION_URL);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("scope", SUAP_SCOPE);
  url.searchParams.set("state", state);
  url.searchParams.set("client_id", clientId);
  return url.toString();
}

export async function exchangeCode(code: string) {
  const { clientId, clientSecret, redirectUri } = getOAuthConfig();
  const response = await fetch(SUAP_TOKEN_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as {
    access_token?: unknown;
    access?: unknown;
  } | null;
  const accessToken =
    typeof data?.access_token === "string"
      ? data.access_token
      : typeof data?.access === "string"
        ? data.access
        : null;
  if (!response.ok || !accessToken) {
    throw new Error(
      `SUAP token exchange failed with status ${response.status}`,
    );
  }
  return accessToken;
}

export async function loadProfile(accessToken: string) {
  const response = await fetch(SUAP_USERINFO_URL, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });
  const profile = (await response
    .json()
    .catch(() => null)) as SuapProfile | null;
  if (!response.ok || !profile) {
    throw new Error(
      `SUAP profile request failed with status ${response.status}`,
    );
  }
  return profile;
}
