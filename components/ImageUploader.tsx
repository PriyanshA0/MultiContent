"use client";

import { ImageUp } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";

import { Button } from "@/components/ui/button";

const cloudinaryCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const cloudinaryUploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

type ImageUploaderProps = {
  onUploaded: (payload: { url: string; publicId: string }) => void;
  label?: string;
};

type CloudinaryUploadResult = {
  info: {
    secure_url: string;
    public_id: string;
  };
};

export default function ImageUploader({ onUploaded, label = "Upload image" }: ImageUploaderProps) {
  if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
    return (
      <Button
        type="button"
        variant="outline"
        disabled
        className="border-zinc-700 text-zinc-500"
        title="Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to enable uploads"
      >
        <ImageUp className="mr-2 h-4 w-4" />
        {label} unavailable
      </Button>
    );
  }

  return (
    <CldUploadWidget
      uploadPreset={cloudinaryUploadPreset}
      options={{
        folder: "multicontent/posts",
        sources: ["local", "camera", "url"],
        multiple: false,
      }}
      onSuccess={(result) => {
        const data = result as CloudinaryUploadResult;
        onUploaded({
          url: data.info.secure_url,
          publicId: data.info.public_id,
        });
      }}
    >
      {({ open }) => (
        <Button
          type="button"
          variant="outline"
          onClick={() => open()}
          className="border-zinc-700 text-zinc-100 hover:bg-zinc-800"
        >
          <ImageUp className="mr-2 h-4 w-4" />
          {label}
        </Button>
      )}
    </CldUploadWidget>
  );
}
