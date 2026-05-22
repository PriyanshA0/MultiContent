import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { isDatabaseAvailable } from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const databaseReady = await isDatabaseAvailable();
  if (!databaseReady) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const user = await User.findOne({ clerkId: userId }).lean();

  return NextResponse.json({ user });
}

export async function PATCH(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const update = {
    displayName: body.displayName,
    username: body.username,
    bio: body.bio,
    website: body.website,
    avatarUrl: body.avatarUrl,
  };

  const databaseReady = await isDatabaseAvailable();
  if (!databaseReady) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  const user = await User.findOneAndUpdate(
    { clerkId: userId },
    { $set: update },
    { upsert: true, new: true }
  );

  return NextResponse.json({ user });
}
