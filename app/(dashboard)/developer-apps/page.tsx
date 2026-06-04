"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { SocialProvider } from "@/models/SocialProviderConfig";
import { platformMeta } from "@/lib/platforms";

type DeveloperAppRecord = {
  userId: string;
  provider: SocialProvider;
  clientId: string;
  secretConfigured: boolean;
  createdAt: string;
  updatedAt: string;
};

type FormState = Record<
  SocialProvider,
  {
    clientId: string;
    clientSecret: string;
    secretConfigured: boolean;
    saving: boolean;
  }
>;

const supportedProviders: SocialProvider[] = ["twitter", "linkedin", "facebook", "instagram"];

export default function DeveloperAppsPage() {
  const initialState = useMemo<FormState>(
    () => ({
      twitter: { clientId: "", clientSecret: "", secretConfigured: false, saving: false },
      linkedin: { clientId: "", clientSecret: "", secretConfigured: false, saving: false },
      facebook: { clientId: "", clientSecret: "", secretConfigured: false, saving: false },
      instagram: { clientId: "", clientSecret: "", secretConfigured: false, saving: false },
    }),
    []
  );

  const [forms, setForms] = useState<FormState>(initialState);

  useEffect(() => {
    fetch("/api/developer-apps")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Failed to load developer apps");
        }
        return response.json();
      })
      .then((payload: { configs?: DeveloperAppRecord[] }) => {
        setForms((current) => {
          const next = { ...current };
          for (const config of payload.configs ?? []) {
            next[config.provider] = {
              clientId: config.clientId,
              clientSecret: "",
              secretConfigured: config.secretConfigured,
              saving: false,
            };
          }
          return next;
        });
      })
      .catch(() => toast.error("Failed to load developer app credentials"));
  }, []);

  const saveProvider = async (provider: SocialProvider) => {
    const current = forms[provider];
    setForms((state) => ({ ...state, [provider]: { ...state[provider], saving: true } }));

    try {
      const response = await fetch("/api/developer-apps", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          clientId: current.clientId,
          clientSecret: current.clientSecret || undefined,
        }),
      });

      const payload = (await response.json()) as { error?: string; config?: DeveloperAppRecord };
      if (!response.ok) {
        throw new Error(payload.error || "Failed to save credentials");
      }

      toast.success(`${platformMeta[provider].label} credentials saved`);
      setForms((state) => ({
        ...state,
        [provider]: {
          clientId: payload.config?.clientId ?? current.clientId,
          clientSecret: "",
          secretConfigured: payload.config?.secretConfigured ?? true,
          saving: false,
        },
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save credentials");
      setForms((state) => ({ ...state, [provider]: { ...state[provider], saving: false } }));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white">Developer Apps</h2>
        <p className="text-sm text-zinc-400">Store each user&apos;s social app credentials securely in MongoDB.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {supportedProviders.map((provider) => {
          const meta = platformMeta[provider];
          const Icon = meta.icon;
          const state = forms[provider];

          return (
            <Card key={provider} className="border-zinc-800 bg-zinc-950/70">
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="h-4 w-4" style={{ color: meta.color }} />
                    {meta.label}
                  </CardTitle>
                  <Badge variant={state.secretConfigured ? "success" : "muted"}>
                    {state.secretConfigured ? "Secret saved" : "Not configured"}
                  </Badge>
                </div>
                <CardDescription>
                  Enter the app credentials for this provider. Leave the secret blank to keep the existing one.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Input
                  value={state.clientId}
                  onChange={(event) =>
                    setForms((current) => ({
                      ...current,
                      [provider]: { ...current[provider], clientId: event.target.value },
                    }))
                  }
                  placeholder={`${meta.label} Client ID`}
                />
                <Input
                  value={state.clientSecret}
                  onChange={(event) =>
                    setForms((current) => ({
                      ...current,
                      [provider]: { ...current[provider], clientSecret: event.target.value },
                    }))
                  }
                  placeholder={state.secretConfigured ? "Leave blank to keep saved secret" : `${meta.label} Client Secret`}
                  type="password"
                />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-zinc-500">Credentials are encrypted before they are stored.</p>
                  <Button className="bg-blue-600 hover:bg-blue-500" onClick={() => saveProvider(provider)} disabled={state.saving}>
                    {state.saving ? "Saving..." : "Save"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
