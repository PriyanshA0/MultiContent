import axios from "axios";

import { PublishInput, PublishResult } from "@/lib/socialPublishers/types";
import { ConnectedAccount } from "@/models/User";

export async function publishToFacebook(
  account: ConnectedAccount,
  input: PublishInput
): Promise<PublishResult> {
  try {
    if (!account.accessToken || !account.pageId) {
      throw new Error("Facebook page token or page id missing.");
    }

    const endpoint = input.imageUrl
      ? `https://graph.facebook.com/v20.0/${account.pageId}/photos`
      : `https://graph.facebook.com/v20.0/${account.pageId}/feed`;

    const response = await axios.post(endpoint, null, {
      params: {
        access_token: account.accessToken,
        url: input.imageUrl,
        message: input.content,
      },
    });

    return {
      platform: "facebook",
      success: true,
      postId: response.data.id,
    };
  } catch (error) {
    return {
      platform: "facebook",
      success: false,
      error: error instanceof Error ? error.message : "Facebook publish failed",
    };
  }
}
