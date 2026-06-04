"use client";

import { Loader2, PlugZap, Unplug } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Platform, platformMeta } from "@/lib/platforms";

type PlatformCardProps = {
  platform: Platform;
  connected: boolean;
  username?: string;
  lastConnectedAt?: string | null;
  oauthEnabled: boolean;
  onConnect: (platform: Platform) => void;
  onDisconnect: (platform: Platform) => void;
  loading?: boolean;
};

export default function PlatformCard({
  platform,
  connected,
  username,
  lastConnectedAt,
  oauthEnabled,
  onConnect,
  onDisconnect,
  loading,
}: PlatformCardProps) {
  const meta = platformMeta[platform];
  const Icon = meta.icon;
  const formattedLastConnected = lastConnectedAt ? new Date(lastConnectedAt).toLocaleString() : null;

  return (
    <Card className="transition hover:border-zinc-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Icon className="h-4 w-4" style={{ color: meta.color }} />
            {meta.label}
          </CardTitle>
          {connected ? <Badge variant="success">Connected</Badge> : <Badge variant="muted">Not Connected</Badge>}
        </div>
        <CardDescription>
          {connected ? `@${username || "account"}` : oauthEnabled ? "Connect your account to publish" : "Coming Soon (Pro)"}
        </CardDescription>
        {formattedLastConnected && <p className="text-xs text-zinc-500">Last connected: {formattedLastConnected}</p>}
      </CardHeader>
      <CardContent>
        {!oauthEnabled ? (
          <Button disabled variant="outline" className="w-full border-zinc-700 text-zinc-400">
            Video Upload Coming Soon (Pro)
          </Button>
        ) : connected ? (
          <Button
            variant="outline"
            className="w-full border-zinc-700 text-zinc-100 hover:bg-zinc-800"
            onClick={() => onDisconnect(platform)}
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unplug className="h-4 w-4" />} Disconnect
          </Button>
        ) : (
          <Button className="w-full bg-blue-600 hover:bg-blue-500" onClick={() => onConnect(platform)} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlugZap className="h-4 w-4" />} Connect
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
