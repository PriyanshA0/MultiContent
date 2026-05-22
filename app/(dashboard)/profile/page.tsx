import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import ProfileForm from "@/components/ProfileForm";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isDatabaseAvailable } from "@/lib/mongodb";
import { publishablePlatforms, platformMeta } from "@/lib/platforms";
import User from "@/models/User";

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const databaseReady = await isDatabaseAvailable();
  const user = databaseReady ? await User.findOne({ clerkId: userId }).lean() : null;

  const connected = publishablePlatforms.filter(
    (platform) => Boolean((user?.connectedAccounts as Record<string, { connected?: boolean }> | undefined)?.[platform]?.connected)
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <ProfileForm
          initial={{
            displayName: user?.displayName,
            username: user?.username,
            bio: user?.bio,
            website: user?.website,
            avatarUrl: user?.avatarUrl,
          }}
        />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Connected accounts</CardTitle>
          <CardDescription>Overview of your active social integrations.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {!databaseReady && <p className="text-sm text-amber-200">MongoDB is unavailable, so profile data is shown in fallback mode.</p>}
          {connected.length === 0 ? (
            <p className="text-sm text-zinc-400">No platform connected yet.</p>
          ) : (
            connected.map((platform) => <Badge key={platform}>{platformMeta[platform].label}</Badge>)
          )}
        </CardContent>
      </Card>
    </div>
  );
}
