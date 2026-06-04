import { connectToDatabase } from "@/lib/mongodb";
import { decryptSecret, encryptSecret } from "@/lib/crypto";
import SocialProviderConfig from "@/models/SocialProviderConfig";
import type { SocialProvider, SocialProviderConfigDocument } from "@/models/SocialProviderConfig";

export type StoredSocialProviderConfig = {
  userId: string;
  provider: SocialProvider;
  clientId: string;
  secretConfigured: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type SocialProviderConfigInput = {
  clientId: string;
  clientSecret?: string;
};

function toStoredConfig(document: SocialProviderConfigDocument): StoredSocialProviderConfig {
  return {
    userId: document.userId,
    provider: document.provider,
    clientId: document.clientId,
    secretConfigured: Boolean(document.encryptedClientSecret),
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

export async function listSocialProviderConfigs(userId: string) {
  await connectToDatabase();

  const configs = await SocialProviderConfig.find({ userId }).lean();
  return configs.map((config) => ({
    userId: config.userId,
    provider: config.provider,
    clientId: config.clientId,
    secretConfigured: Boolean(config.encryptedClientSecret),
    createdAt: config.createdAt,
    updatedAt: config.updatedAt,
  }));
}

export async function getSocialProviderConfig(userId: string, provider: SocialProvider) {
  await connectToDatabase();

  const config = await SocialProviderConfig.findOne({ userId, provider }).lean();
  if (!config) {
    return null;
  }

  return {
    userId: config.userId,
    provider: config.provider,
    clientId: config.clientId,
    clientSecret: decryptSecret(config.encryptedClientSecret),
    secretConfigured: Boolean(config.encryptedClientSecret),
    createdAt: config.createdAt,
    updatedAt: config.updatedAt,
  };
}

export async function upsertSocialProviderConfig(
  userId: string,
  provider: SocialProvider,
  input: SocialProviderConfigInput
) {
  if (!input.clientId?.trim()) {
    throw new Error("Client ID is required.");
  }

  await connectToDatabase();

  const existing = await SocialProviderConfig.findOne({ userId, provider }).lean();
  const encryptedClientSecret = input.clientSecret?.trim()
    ? encryptSecret(input.clientSecret.trim())
    : existing?.encryptedClientSecret;

  if (!encryptedClientSecret) {
    throw new Error("Client secret is required the first time you save a provider.");
  }

  const updated = await SocialProviderConfig.findOneAndUpdate(
    { userId, provider },
    {
      $set: {
        clientId: input.clientId.trim(),
        encryptedClientSecret,
      },
    },
    { upsert: true, new: true }
  );

  return updated ? toStoredConfig(updated.toObject()) : null;
}

export async function deleteSocialProviderConfig(userId: string, provider: SocialProvider) {
  await connectToDatabase();
  await SocialProviderConfig.deleteOne({ userId, provider });
}
