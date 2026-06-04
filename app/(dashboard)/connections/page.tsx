import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import ConnectionsClient from "@/components/ConnectionsClient";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";

export default async function ConnectionsPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  await connectToDatabase();
  const user = await User.findOne({ clerkId: userId }).lean();

  return <ConnectionsClient initialUser={user ? JSON.parse(JSON.stringify(user)) : null} />;
}
