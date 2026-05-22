import crypto from "crypto";

import { Platform, publishablePlatforms } from "@/lib/platforms";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

type OAuthConfig = {
  authUrl: string;
  tokenUrl: string;
  clientId?: string;
  clientSecret?: string;
  scopes: string[];
};

const configs: Record<Platform, OAuthConfig | null> = {
  instagram: {
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    clientId: process.env.INSTAGRAM_APP_ID,
    clientSecret: process.env.INSTAGRAM_APP_SECRET,
    scopes: ["instagram_basic", "instagram_content_publish", "pages_show_list", "pages_read_engagement"],
  },
  twitter: {
    authUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    clientId: process.env.TWITTER_CLIENT_ID,
    clientSecret: process.env.TWITTER_CLIENT_SECRET,
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
  },
  linkedin: {
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    clientId: process.env.LINKEDIN_CLIENT_ID,
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
    scopes: ["openid", "profile", "w_member_social"],
  },
  facebook: {
    authUrl: "https://www.facebook.com/v20.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v20.0/oauth/access_token",
    clientId: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    scopes: ["pages_manage_posts", "pages_show_list", "pages_read_engagement"],
  },
  pinterest: null,
  threads: null,
};

export function isSupportedOAuthPlatform(platform: string): platform is Platform {
  return publishablePlatforms.includes(platform as Platform);
}

export function createOAuthState() {
  return crypto.randomBytes(20).toString("hex");
}

export function getOAuthConfig(platform: Platform) {
  const config = configs[platform];
  if (!config) {
    throw new Error(`${platform} is not supported yet.`);
  }
  if (!config.clientId || !config.clientSecret) {
    throw new Error(`OAuth credentials for ${platform} are not configured.`);
  }
  return config;
}

export function getCallbackUrl(platform: Platform) {
  return `${APP_URL}/api/social/callback/${platform}`;
}

export function getConnectUrl(platform: Platform, state: string) {
  const config = getOAuthConfig(platform);
  const params = new URLSearchParams({
    client_id: config.clientId!,
    redirect_uri: getCallbackUrl(platform),
    response_type: "code",
    state,
    scope: config.scopes.join(" "),
  });

  if (platform === "twitter") {
    params.set("code_challenge", state.slice(0, 40));
    params.set("code_challenge_method", "plain");
  }

  return `${config.authUrl}?${params.toString()}`;
}
