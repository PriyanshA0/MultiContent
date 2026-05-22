import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import ComposeBox from "@/components/ComposeBox";
import { isDatabaseAvailable } from "@/lib/mongodb";
import { publishablePlatforms, Platform } from "@/lib/platforms";
import Post from "@/models/Post";
import User from "@/models/User";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const databaseReady = await isDatabaseAvailable();

  const user = databaseReady ? await User.findOne({ clerkId: userId }).lean() : null;
  const history = databaseReady ? await Post.find({ userId }).sort({ createdAt: -1 }).limit(10).lean() : [];

  const connectedPlatforms = publishablePlatforms.filter(
    (platform) => Boolean((user?.connectedAccounts as Record<string, { connected?: boolean }> | undefined)?.[platform]?.connected)
  ) as Platform[];

  return (
    <div className="space-y-4">
      {!databaseReady && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          MongoDB is not available, so the dashboard is running in read-only fallback mode.
        </div>
      )}
      <ComposeBox connectedPlatforms={connectedPlatforms} history={JSON.parse(JSON.stringify(history))} />
    </div>
  );
}
