import axios from "axios";

import { PublishInput, PublishResult } from "@/lib/socialPublishers/types";
import { ConnectedAccount } from "@/models/User";

export async function publishToInstagram(
  account: ConnectedAccount,
  input: PublishInput
): Promise<PublishResult> {
  try {
    if (!account.accessToken || !account.userId) {
      throw new Error("Instagram token or business account id missing.");
    }
    if (!input.imageUrl) {
      throw new Error("Instagram currently requires an image URL.");
    }

    const containerResponse = await axios.post(
      `https://graph.facebook.com/v20.0/${account.userId}/media`,
      null,
      {
        params: {
          image_url: input.imageUrl,
          caption: input.content,
          access_token: account.accessToken,
        },
      }
    );

    const creationId = containerResponse.data.id;

    const publishResponse = await axios.post(
      `https://graph.facebook.com/v20.0/${account.userId}/media_publish`,
      null,
      {
        params: {
          creation_id: creationId,
          access_token: account.accessToken,
        },
      }
    );

    return {
      platform: "instagram",
      success: true,
      postId: publishResponse.data.id,
    };
  } catch (error) {
    return {
      platform: "instagram",
      success: false,
      error: error instanceof Error ? error.message : "Instagram publish failed",
    };
  }
}
