import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import {
  buildAuthorizationUrl,
  createOAuthState,
  createPkceVerifier,
  getOAuthCredentialsForUser,
  isSupportedOAuthPlatform,
} from "@/lib/socialAuth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const { platform } = await params;
  if (!isSupportedOAuthPlatform(platform)) {
    return NextResponse.redirect(new URL("/connections?error=unsupported", request.url));
  }

  try {
    const credentials = await getOAuthCredentialsForUser(userId, platform);
    const state = `${userId}.${createOAuthState()}`;
    const codeVerifier = platform === "twitter" ? createPkceVerifier() : undefined;
    const redirectUrl = buildAuthorizationUrl(platform, credentials, state, codeVerifier);

    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(`oauth_state_${platform}`, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600,
      path: "/",
    });

    if (codeVerifier) {
      response.cookies.set(`oauth_verifier_${platform}`, codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 600,
        path: "/",
      });
    }

    return response;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("not configured") ? "missing-credentials" : "oauth-config";
    return NextResponse.redirect(new URL(`/connections?error=${message}`, request.url));
  }
}
