import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { Platform } from "@/lib/platforms";
import { publishToFacebook } from "@/lib/socialPublishers/facebook";
import { publishToInstagram } from "@/lib/socialPublishers/instagram";
import { publishToLinkedIn } from "@/lib/socialPublishers/linkedin";
import { publishToTwitter } from "@/lib/socialPublishers/twitter";
import { PublishInput, PublishResult } from "@/lib/socialPublishers/types";
import Post from "@/models/Post";
import User from "@/models/User";

const publishers: Record<Platform, (account: any, input: PublishInput) => Promise<PublishResult>> = {
  instagram: publishToInstagram,
  twitter: publishToTwitter,
  linkedin: publishToLinkedIn,
  facebook: publishToFacebook,
  pinterest: async () => ({ platform: "pinterest", success: false, error: "Coming soon" }),
  threads: async () => ({ platform: "threads", success: false, error: "Coming soon" }),
};

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { content, imageUrl, platforms } = body as {
    content?: string;
    imageUrl?: string;
    platforms?: Platform[];
  };

  if (!content || !platforms || !platforms.length) {
    return NextResponse.json({ error: "Content and platforms are required" }, { status: 400 });
  }

  await connectToDatabase();
  const user = await User.findOne({ clerkId: userId }).lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const input: PublishInput = { content, imageUrl };

  const settled = await Promise.allSettled(
    platforms.map(async (platform) => {
      const account = (user.connectedAccounts as Record<string, any>)[platform];
      if (!account?.connected) {
        return {
          platform,
          success: false,
          error: "Platform not connected",
        } as PublishResult;
      }
      return publishers[platform](account, input);
    })
  );

  const results: PublishResult[] = settled.map((entry, index) => {
    if (entry.status === "fulfilled") {
      return entry.value;
    }
    return {
      platform: platforms[index],
      success: false,
      error: entry.reason instanceof Error ? entry.reason.message : "Publish failed",
    };
  });

  const successCount = results.filter((result) => result.success).length;
  const status =
    successCount === platforms.length
      ? "published"
      : successCount > 0
      ? "partial"
      : "failed";

  await Post.create({
    userId,
    content,
    imageUrl,
    platforms,
    publishedAt: new Date(),
    status,
    results,
  });

  return NextResponse.json({ success: true, status, results });
}
