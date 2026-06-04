import { Model, Schema, model, models } from "mongoose";

export type SocialProvider = "instagram" | "twitter" | "linkedin" | "facebook";

export type SocialProviderConfigDocument = {
  userId: string;
  provider: SocialProvider;
  clientId: string;
  encryptedClientSecret: string;
  createdAt: Date;
  updatedAt: Date;
};

const SocialProviderConfigSchema = new Schema<SocialProviderConfigDocument>(
  {
    userId: { type: String, required: true, index: true },
    provider: {
      type: String,
      required: true,
      enum: ["instagram", "twitter", "linkedin", "facebook"],
      index: true,
    },
    clientId: { type: String, required: true },
    encryptedClientSecret: { type: String, required: true },
  },
  { timestamps: true }
);

SocialProviderConfigSchema.index({ userId: 1, provider: 1 }, { unique: true });

const SocialProviderConfig =
  (models.SocialProviderConfig as Model<SocialProviderConfigDocument>) ||
  model<SocialProviderConfigDocument>("SocialProviderConfig", SocialProviderConfigSchema);

export default SocialProviderConfig;
