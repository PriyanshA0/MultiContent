import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";

import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Missing webhook secret" }, { status: 500 });
  }

  const payload = await request.text();
  const headersList = await headers();

  const svixHeaders = {
    "svix-id": headersList.get("svix-id") ?? "",
    "svix-timestamp": headersList.get("svix-timestamp") ?? "",
    "svix-signature": headersList.get("svix-signature") ?? "",
  };

  const webhook = new Webhook(secret);
  let event: { type: string; data: Record<string, unknown> };

  try {
    event = webhook.verify(payload, svixHeaders) as {
      type: string;
      data: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (!["user.created", "user.updated"].includes(event.type)) {
    return NextResponse.json({ success: true });
  }

  const id = String(event.data.id);
  const email = Array.isArray(event.data.email_addresses)
    ? String((event.data.email_addresses[0] as { email_address?: string })?.email_address ?? "")
    : "";

  await connectToDatabase();

  await User.findOneAndUpdate(
    { clerkId: id },
    {
      $set: {
        clerkId: id,
        email,
        username: String(event.data.username ?? ""),
        displayName: `${String(event.data.first_name ?? "")} ${String(event.data.last_name ?? "")}`.trim(),
        avatarUrl: String(event.data.image_url ?? ""),
      },
      $setOnInsert: {
        connectedAccounts: {
          instagram: { connected: false, lastConnectedAt: null },
          twitter: { connected: false, lastConnectedAt: null },
          linkedin: { connected: false, lastConnectedAt: null },
          facebook: { connected: false, lastConnectedAt: null },
        },
      },
    },
    { upsert: true }
  );

  return NextResponse.json({ success: true });
}
