import { Model, Schema, model, models } from "mongoose";

export type ConnectedAccount = {
  connected?: boolean;
  accessToken?: string;
  accessSecret?: string;
  userId?: string;
  username?: string;
  pageId?: string;
  pageName?: string;
  refreshToken?: string;
};

export type UserDocument = {
  clerkId: string;
  email?: string;
  username?: string;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
  website?: string;
  connectedAccounts: {
    instagram: ConnectedAccount;
    twitter: ConnectedAccount;
    linkedin: ConnectedAccount;
    facebook: ConnectedAccount;
  };
  createdAt: Date;
};

const accountSchema = new Schema<ConnectedAccount>(
  {
    connected: { type: Boolean, default: false },
    accessToken: String,
    accessSecret: String,
    userId: String,
    username: String,
    pageId: String,
    pageName: String,
    refreshToken: String,
  },
  { _id: false }
);

const UserSchema = new Schema<UserDocument>({
  clerkId: { type: String, required: true, unique: true },
  email: String,
  username: String,
  displayName: String,
  bio: String,
  avatarUrl: String,
  website: String,
  connectedAccounts: {
    instagram: { type: accountSchema, default: {} },
    twitter: { type: accountSchema, default: {} },
    linkedin: { type: accountSchema, default: {} },
    facebook: { type: accountSchema, default: {} },
  },
  createdAt: { type: Date, default: Date.now },
});

const User = (models.User as Model<UserDocument>) || model<UserDocument>("User", UserSchema);

export default User;
