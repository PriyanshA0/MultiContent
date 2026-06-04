import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import {
  deleteSocialProviderConfig,
  listSocialProviderConfigs,
  upsertSocialProviderConfig,
} from "@/lib/socialProviderConfigs";
import { isSupportedOAuthPlatform } from "@/lib/socialAuth";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const configs = await listSocialProviderConfigs(userId);
  return NextResponse.json({ configs });
}

export async function PUT(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    provider?: string;
    clientId?: string;
    clientSecret?: string;
  };

  if (!body.provider || !isSupportedOAuthPlatform(body.provider)) {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  try {
    const config = await upsertSocialProviderConfig(userId, body.provider, {
      clientId: body.clientId ?? "",
      clientSecret: body.clientSecret,
    });

    return NextResponse.json({ config });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to save credentials";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { provider?: string };
  if (!body.provider || !isSupportedOAuthPlatform(body.provider)) {
    return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
  }

  await deleteSocialProviderConfig(userId, body.provider);
  return NextResponse.json({ success: true });
}
