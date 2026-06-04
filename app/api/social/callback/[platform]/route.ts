import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import {
  exchangeOAuthCode,
  getOAuthCredentialsForUser,
  isSupportedOAuthPlatform,
} from "@/lib/socialAuth";
import User from "@/models/User";

function readCookie(cookieHeader: string | null, name: string) {
  return cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=");
}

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

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieHeader = request.headers.get("cookie");
  const cookieState = readCookie(cookieHeader, `oauth_state_${platform}`);
  const cookieVerifier = readCookie(cookieHeader, `oauth_verifier_${platform}`);

  if (!code || !state || !cookieState || cookieState !== state) {
    return NextResponse.redirect(new URL(`/connections?error=state-${platform}`, request.url));
  }

  if (!state.startsWith(`${userId}.`)) {
    return NextResponse.redirect(new URL(`/connections?error=state-user-${platform}`, request.url));
  }

  try {
    const credentials = await getOAuthCredentialsForUser(userId, platform);
    const tokenResponse = await exchangeOAuthCode(platform, credentials, code, cookieVerifier ?? undefined);
    const accessToken = tokenResponse.access_token;
    const refreshToken = tokenResponse.refresh_token;

    await connectToDatabase();

    await User.findOneAndUpdate(
      { clerkId: userId },
      {
        $set: {
          [`connectedAccounts.${platform}.connected`]: true,
          [`connectedAccounts.${platform}.accessToken`]: accessToken,
          [`connectedAccounts.${platform}.refreshToken`]: refreshToken,
          [`connectedAccounts.${platform}.lastConnectedAt`]: new Date(),
          [`connectedAccounts.${platform}.username`]: `${platform}_user`,
        },
      },
      { upsert: true }
    );

    const response = NextResponse.redirect(new URL(`/connections?connected=${platform}`, request.url));
    response.cookies.delete(`oauth_state_${platform}`);
    response.cookies.delete(`oauth_verifier_${platform}`);
    return response;
  } catch {
    return NextResponse.redirect(new URL(`/connections?error=oauth-${platform}`, request.url));
  }
}
