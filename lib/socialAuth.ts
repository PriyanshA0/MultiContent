import crypto from "crypto";

import type { SocialProvider } from "@/models/SocialProviderConfig";
import { getSocialProviderConfig } from "@/lib/socialProviderConfigs";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

type OAuthDefinition = {
  authUrl: string;
  tokenUrl: string;
  scopes: string[];
  usesPkce?: boolean;
};

const oauthDefinitions: Record<SocialProvider, OAuthDefinition> = {
  instagram: {
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    scopes: ["instagram_basic", "instagram_content_publish", "pages_show_list", "pages_read_engagement"],
  },
  twitter: {
    authUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    usesPkce: true,
  },
  linkedin: {
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: ["openid", "profile", "w_member_social"],
  },
  facebook: {
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    scopes: ["pages_manage_posts", "pages_show_list", "pages_read_engagement"],
  },
};

export type OAuthCredentials = {
  clientId: string;
  clientSecret: string;
};

export function isSupportedOAuthPlatform(platform: string): platform is SocialProvider {
  return Object.prototype.hasOwnProperty.call(oauthDefinitions, platform);
}

export function createOAuthState() {
  return crypto.randomBytes(20).toString("hex");
}

export function createPkceVerifier() {
  return crypto.randomBytes(32).toString("base64url");
}

export function createPkceChallenge(verifier: string) {
  return crypto.createHash("sha256").update(verifier).digest("base64url");
}

export function getCallbackUrl(provider: SocialProvider) {
  return `${APP_URL}/api/social/callback/${provider}`;
}

export async function getOAuthCredentialsForUser(userId: string, provider: SocialProvider) {
  const config = await getSocialProviderConfig(userId, provider);
  if (!config) {
    throw new Error(`OAuth credentials for ${provider} are not configured.`);
  }

  return {
    clientId: config.clientId,
    clientSecret: config.clientSecret,
  } satisfies OAuthCredentials;
}

export function buildAuthorizationUrl(
  provider: SocialProvider,
  credentials: OAuthCredentials,
  state: string,
  codeVerifier?: string
) {
  const definition = oauthDefinitions[provider];
  if (!definition) {
    throw new Error(`${provider} is not supported yet.`);
  }

  const params = new URLSearchParams({
    client_id: credentials.clientId,
    redirect_uri: getCallbackUrl(provider),
    response_type: "code",
    state,
    scope: definition.scopes.join(" "),
  });

  if (definition.usesPkce) {
    if (!codeVerifier) {
      throw new Error("Missing PKCE verifier.");
    }
    params.set("code_challenge", createPkceChallenge(codeVerifier));
    params.set("code_challenge_method", "S256");
  }

  return `${definition.authUrl}?${params.toString()}`;
}

export async function exchangeOAuthCode(
  provider: SocialProvider,
  credentials: OAuthCredentials,
  code: string,
  codeVerifier?: string
) {
  const definition = oauthDefinitions[provider];
  if (!definition) {
    throw new Error(`${provider} is not supported yet.`);
  }

  const params = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: getCallbackUrl(provider),
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
  });

  if (definition.usesPkce) {
    if (!codeVerifier) {
      throw new Error("Missing PKCE verifier.");
    }
    params.set("code_verifier", codeVerifier);
  }

  const response = await fetch(definition.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OAuth token exchange failed for ${provider}: ${errorText}`);
  }

  return response.json() as Promise<{
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
    scope?: string;
    token_type?: string;
  }>;
}
