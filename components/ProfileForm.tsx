"use client";

import axios from "axios";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import ImageUploader from "@/components/ImageUploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProfileFormProps = {
  initial: {
    displayName?: string;
    username?: string;
    bio?: string;
    website?: string;
    avatarUrl?: string;
  };
};

export default function ProfileForm({ initial }: ProfileFormProps) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await axios.patch("/api/user", form);
      toast.success("Profile updated");
    } catch {
      toast.error("Unable to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile details</CardTitle>
        <CardDescription>Manage your public identity and creator metadata.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          {form.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.avatarUrl} alt="avatar" className="h-14 w-14 rounded-full border border-zinc-700 object-cover" />
          ) : (
            <div className="h-14 w-14 rounded-full border border-zinc-700 bg-zinc-800" />
          )}
          <ImageUploader onUploaded={({ url }) => setForm((prev) => ({ ...prev, avatarUrl: url }))} label="Upload avatar" />
        </div>
        <Input
          placeholder="Display name"
          value={form.displayName || ""}
          onChange={(event) => setForm((prev) => ({ ...prev, displayName: event.target.value }))}
        />
        <Input
          placeholder="Username"
          value={form.username || ""}
          onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
        />
        <Textarea
          placeholder="Bio"
          value={form.bio || ""}
          onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
        />
        <Input
          placeholder="Website URL"
          value={form.website || ""}
          onChange={(event) => setForm((prev) => ({ ...prev, website: event.target.value }))}
        />
        <Button onClick={save} className="bg-blue-600 hover:bg-blue-500" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save profile"}
        </Button>
      </CardContent>
    </Card>
  );
}
