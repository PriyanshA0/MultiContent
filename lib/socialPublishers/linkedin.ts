import axios from "axios";

import { PublishInput, PublishResult } from "@/lib/socialPublishers/types";
import { ConnectedAccount } from "@/models/User";

export async function publishToLinkedIn(
  account: ConnectedAccount,
  input: PublishInput
): Promise<PublishResult> {
  try {
    if (!account.accessToken || !account.userId) {
      throw new Error("LinkedIn token or member id missing.");
    }

    const author = `urn:li:person:${account.userId}`;

    await axios.post(
      "https://api.linkedin.com/v2/ugcPosts",
      {
        author,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: input.content },
            shareMediaCategory: input.imageUrl ? "IMAGE" : "NONE",
            media: input.imageUrl
              ? [
                  {
                    status: "READY",
                    originalUrl: input.imageUrl,
                  },
                ]
              : [],
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      },
      {
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          "X-Restli-Protocol-Version": "2.0.0",
        },
      }
    );

    return {
      platform: "linkedin",
      success: true,
      postId: `linkedin:${Date.now()}`,
    };
  } catch (error) {
    return {
      platform: "linkedin",
      success: false,
      error: error instanceof Error ? error.message : "LinkedIn publish failed",
    };
  }
}
