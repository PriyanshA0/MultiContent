import { Platform } from "@/lib/platforms";
import { ConnectedAccount } from "@/models/User";

export type PublishInput = {
  content: string;
  imageUrl?: string;
};

export type PublishResult = {
  platform: Platform;
  success: boolean;
  postId?: string;
  error?: string;
};

export type Publisher = (
  account: ConnectedAccount,
  input: PublishInput
) => Promise<PublishResult>;
