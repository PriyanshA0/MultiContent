import axios from "axios";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { getCallbackUrl, getOAuthConfig, isSupportedOAuthPlatform } from "@/lib/socialAuth";
import User from "@/models/User";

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
  const cookieState = request.headers
    .get("cookie")
    ?.split(";")
    .find((row) => row.trim().startsWith(`oauth_state_${platform}=`))
    ?.split("=")[1];

  if (!code || !state || !cookieState || cookieState !== state) {
    return NextResponse.redirect(new URL(`/connections?error=state-${platform}`, request.url));
  }

  try {
    const config = getOAuthConfig(platform);

    const tokenResponse = await axios.post(
      config.tokenUrl,
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: getCallbackUrl(platform),
        client_id: config.clientId!,
        client_secret: config.clientSecret!,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    const accessToken = tokenResponse.data.access_token as string;
    const refreshToken = tokenResponse.data.refresh_token as string | undefined;

    await connectToDatabase();

    await User.findOneAndUpdate(
      { clerkId: userId },
      {
        $set: {
          [`connectedAccounts.${platform}.connected`]: true,
          [`connectedAccounts.${platform}.accessToken`]: accessToken,
          [`connectedAccounts.${platform}.refreshToken`]: refreshToken,
          [`connectedAccounts.${platform}.username`]: `${platform}_user`,
        },
      },
      { upsert: true }
    );

    const response = NextResponse.redirect(new URL(`/connections?connected=${platform}`, request.url));
    response.cookies.delete(`oauth_state_${platform}`);
    return response;
  } catch {
    return NextResponse.redirect(new URL(`/connections?error=oauth-${platform}`, request.url));
  }
}
