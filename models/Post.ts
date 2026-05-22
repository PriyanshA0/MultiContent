import { Model, Schema, model, models } from "mongoose";

export type PostResult = {
  platform: string;
  success: boolean;
  postId?: string;
  error?: string;
};

export type PostDocument = {
  userId: string;
  content: string;
  imageUrl?: string;
  imagePublicId?: string;
  platforms: string[];
  publishedAt?: Date;
  status: "draft" | "published" | "partial" | "failed";
  results: PostResult[];
  createdAt: Date;
};

const PostSchema = new Schema<PostDocument>({
  userId: { type: String, required: true },
  content: { type: String, required: true },
  imageUrl: String,
  imagePublicId: String,
  platforms: [String],
  publishedAt: Date,
  status: {
    type: String,
    enum: ["draft", "published", "partial", "failed"],
    default: "draft",
  },
  results: [
    {
      platform: String,
      success: Boolean,
      postId: String,
      error: String,
      _id: false,
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

const Post = (models.Post as Model<PostDocument>) || model<PostDocument>("Post", PostSchema);

export default Post;
