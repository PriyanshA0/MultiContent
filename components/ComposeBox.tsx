"use client";

import axios from "axios";
import { Loader2, Lock } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import ImageUploader from "@/components/ImageUploader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Platform, platformMeta } from "@/lib/platforms";

type PostHistory = {
  _id: string;
  content: string;
  status: string;
  createdAt: string;
  results: {
    platform: string;
    success: boolean;
    error?: string;
  }[];
};

type ComposeBoxProps = {
  connectedPlatforms: Platform[];
  history: PostHistory[];
};

const MAX_CHAR = 2200;

export default function ComposeBox({ connectedPlatforms, history }: ComposeBoxProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [imagePublicId, setImagePublicId] = useState<string | undefined>(undefined);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(connectedPlatforms.slice(0, 1));
  const [publishing, setPublishing] = useState(false);

  const canPublish = content.trim().length > 0 && selectedPlatforms.length > 0;

  const previews = useMemo(
    () => selectedPlatforms.map((platform) => ({ platform, label: platformMeta[platform].label })),
    [selectedPlatforms]
  );

  const togglePlatform = (platform: Platform, checked: boolean) => {
    setSelectedPlatforms((prev) => {
      if (checked) {
        return [...new Set([...prev, platform])];
      }
      return prev.filter((item) => item !== platform);
    });
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const response = await axios.post("/api/publish", {
        content,
        imageUrl,
        imagePublicId,
        platforms: selectedPlatforms,
      });

      response.data.results.forEach((result: { platform: string; success: boolean; error?: string }) => {
        if (result.success) {
          toast.success(`Published on ${result.platform}`);
        } else {
          toast.error(`${result.platform}: ${result.error || "failed"}`);
        }
      });

      setContent("");
      setImageUrl(undefined);
      setImagePublicId(undefined);
    } catch {
      toast.error("Publishing failed");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>Compose</CardTitle>
            <CardDescription>Write once, publish everywhere.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={content}
              onChange={(event) => setContent(event.target.value.slice(0, MAX_CHAR))}
              placeholder="What do you want to share today?"
              className="min-h-44"
            />
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Character count</span>
              <span>
                {content.length}/{MAX_CHAR}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ImageUploader
                onUploaded={({ url, publicId }) => {
                  setImageUrl(url);
                  setImagePublicId(publicId);
                }}
                label="Attach image"
              />
              <Button type="button" disabled variant="outline" className="border-zinc-700 text-zinc-400">
                <Lock className="mr-2 h-4 w-4" />
                Upload Video (Pro)
              </Button>
            </div>
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="preview" className="max-h-64 w-full rounded-xl border border-zinc-800 object-cover" />
            )}

            <div className="rounded-xl border border-zinc-800 p-4">
              <p className="mb-3 text-sm text-zinc-300">Select platforms</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {connectedPlatforms.map((platform) => {
                  const meta = platformMeta[platform];
                  const Icon = meta.icon;
                  const checked = selectedPlatforms.includes(platform);
                  return (
                    <label key={platform} className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 p-3">
                      <Checkbox checked={checked} onCheckedChange={(value) => togglePlatform(platform, Boolean(value))} />
                      <Icon className="h-4 w-4" style={{ color: meta.color }} />
                      <span className="text-sm text-zinc-200">{meta.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <Button className="w-full bg-blue-600 hover:bg-blue-500" disabled={!canPublish || publishing} onClick={publish}>
              {publishing ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post to Selected Platforms"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent posts</CardTitle>
            <CardDescription>Last 10 publishing attempts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {history.length === 0 ? (
              <p className="text-sm text-zinc-400">No posts yet.</p>
            ) : (
              history.map((post) => (
                <div key={post._id} className="rounded-xl border border-zinc-800 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="line-clamp-1 text-sm text-zinc-200">{post.content}</p>
                    <Badge variant={post.status === "published" ? "success" : post.status === "failed" ? "destructive" : "muted"}>
                      {post.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {post.results.map((result) => (
                      <Badge key={`${post._id}-${result.platform}`} variant={result.success ? "success" : "destructive"}>
                        {result.platform}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card className="sticky top-6">
          <CardHeader>
            <CardTitle>Live preview</CardTitle>
            <CardDescription>Switch tabs to preview style per platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={previews[0]?.platform || "twitter"}>
              <TabsList>
                {previews.map((preview) => (
                  <TabsTrigger key={preview.platform} value={preview.platform}>
                    {preview.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {previews.map((preview) => (
                <TabsContent key={preview.platform} value={preview.platform}>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                    <p className="mb-3 text-xs uppercase tracking-[0.2em] text-zinc-500">{preview.label} mock</p>
                    <p className="whitespace-pre-wrap text-sm text-zinc-200">{content || "Your post preview appears here."}</p>
                    {imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imageUrl} alt="preview" className="mt-4 w-full rounded-lg border border-zinc-800" />
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
