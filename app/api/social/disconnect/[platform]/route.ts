import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { isSupportedOAuthPlatform } from "@/lib/socialAuth";
import User from "@/models/User";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { platform } = await params;
  if (!isSupportedOAuthPlatform(platform)) {
    return NextResponse.json({ error: "Unsupported platform" }, { status: 400 });
  }

  await connectToDatabase();

  await User.findOneAndUpdate(
    { clerkId: userId },
    {
      $set: {
        [`connectedAccounts.${platform}`]: {
          connected: false,
          accessToken: "",
          accessSecret: "",
          userId: "",
          username: "",
          pageId: "",
          pageName: "",
          lastConnectedAt: null,
        },
      },
    }
  );

  return NextResponse.json({ success: true });
}
