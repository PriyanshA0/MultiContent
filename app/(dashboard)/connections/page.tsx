"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import PlatformCard from "@/components/PlatformCard";
import { Platform, platformNames, platformMeta } from "@/lib/platforms";

type UserRecord = {
  connectedAccounts?: Record<Platform, { connected?: boolean; username?: string }>;
};

export default function ConnectionsPage() {
  const [user, setUser] = useState<UserRecord | null>(null);
  const [loadingPlatform, setLoadingPlatform] = useState<Platform | null>(null);

  const loadUser = async () => {
    const response = await axios.get("/api/user");
    setUser(response.data.user || null);
  };

  useEffect(() => {
    loadUser().catch(() => toast.error("Failed to load connections"));
  }, []);

  const handleConnect = (platform: Platform) => {
    setLoadingPlatform(platform);
    window.location.href = `/api/social/connect/${platform}`;
  };

  const handleDisconnect = async (platform: Platform) => {
    setLoadingPlatform(platform);
    try {
      await axios.delete(`/api/social/disconnect/${platform}`);
      toast.success(`${platformMeta[platform].label} disconnected`);
      await loadUser();
    } catch {
      toast.error("Failed to disconnect");
    } finally {
      setLoadingPlatform(null);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-white">Platform Connections</h2>
        <p className="text-sm text-zinc-400">Connect accounts to enable one-click cross-posting.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {platformNames.map((platform) => {
          const account = user?.connectedAccounts?.[platform];
          return (
            <PlatformCard
              key={platform}
              platform={platform}
              connected={Boolean(account?.connected)}
              username={account?.username}
              oauthEnabled={platformMeta[platform].oauthEnabled}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              loading={loadingPlatform === platform}
            />
          );
        })}
      </div>
    </div>
  );
}
