import { TwitterApi } from "twitter-api-v2";

import { PublishInput, PublishResult } from "@/lib/socialPublishers/types";
import { ConnectedAccount } from "@/models/User";

export async function publishToTwitter(
  account: ConnectedAccount,
  input: PublishInput
): Promise<PublishResult> {
  try {
    if (!account.accessToken) {
      throw new Error("Twitter access token is missing.");
    }

    const client = new TwitterApi(account.accessToken).readWrite;

    const mediaIds: string[] = [];
    if (input.imageUrl) {
      const response = await fetch(input.imageUrl);
      if (!response.ok) {
        throw new Error("Unable to fetch image for Twitter upload.");
      }
      const imageBuffer = Buffer.from(await response.arrayBuffer());
      const mediaId = await client.v1.uploadMedia(imageBuffer, {
        mimeType: "image/jpeg",
      });
      mediaIds.push(mediaId);
    }

    const tweet = await client.v2.tweet(
      mediaIds.length
        ? {
            text: input.content,
            media: { media_ids: [mediaIds[0]] },
          }
        : {
            text: input.content,
          }
    );

    return {
      platform: "twitter",
      success: true,
      postId: tweet.data.id,
    };
  } catch (error) {
    return {
      platform: "twitter",
      success: false,
      error: error instanceof Error ? error.message : "Twitter publish failed",
    };
  }
}
