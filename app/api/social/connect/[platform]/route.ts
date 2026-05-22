import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { createOAuthState, getConnectUrl, isSupportedOAuthPlatform } from "@/lib/socialAuth";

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
    return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
  }

  const state = `${userId}.${createOAuthState()}`;
  const redirectUrl = getConnectUrl(platform, state);

  const response = NextResponse.redirect(redirectUrl);
  response.cookies.set(`oauth_state_${platform}`, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });

  return response;
}
