"use client";

import axios from "axios";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import PlatformCard from "@/components/PlatformCard";
import { Platform, platformNames, platformMeta } from "@/lib/platforms";

type ConnectionAccount = {
  connected?: boolean;
  username?: string;
  lastConnectedAt?: string | null;
};

type UserRecord = {
  connectedAccounts?: Partial<Record<Platform, ConnectionAccount>>;
};

type ConnectionsClientProps = {
  initialUser: UserRecord | null;
};

export default function ConnectionsClient({ initialUser }: ConnectionsClientProps) {
  const [user, setUser] = useState<UserRecord | null>(initialUser);
  const [loadingPlatform, setLoadingPlatform] = useState<Platform | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const connected = searchParams.get("connected");
    const error = searchParams.get("error");

    if (connected && connected in platformMeta) {
      toast.success(`${platformMeta[connected as Platform].label} connected`);
    }

    if (error === "missing-credentials") {
      toast.error("Add your developer app credentials first.");
    } else if (error?.startsWith("oauth-")) {
      toast.error("OAuth flow failed. Check the app credentials and callback URLs.");
    } else if (error?.startsWith("state-")) {
      toast.error("OAuth state validation failed. Please try again.");
    }
  }, [searchParams]);

  const handleConnect = (platform: Platform) => {
    setLoadingPlatform(platform);
    window.location.href = `/api/social/connect/${platform}`;
  };

  const handleDisconnect = async (platform: Platform) => {
    setLoadingPlatform(platform);
    try {
      await axios.delete(`/api/social/disconnect/${platform}`);
      setUser((current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          connectedAccounts: {
            ...current.connectedAccounts,
            [platform]: {
              ...current.connectedAccounts?.[platform],
              connected: false,
              username: undefined,
              lastConnectedAt: null,
            },
          },
        };
      });
      toast.success(`${platformMeta[platform].label} disconnected`);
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
              lastConnectedAt={account?.lastConnectedAt ?? null}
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