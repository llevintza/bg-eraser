import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import type { RemovalJob } from "@bg-eraser/shared";

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? "us-east-1" });

export function isMockMode(): boolean {
  return process.env.MOCK_WORKERS === "true" || process.env.MOCK_WORKERS === "1";
}

/**
 * Enqueue a removal job onto SQS (or no-op log in mock mode).
 * Mock processing is handled by the web app / local worker scripts, not this package,
 * so Next.js never bundles Playwright.
 */
export async function enqueueRemovalJob(job: RemovalJob): Promise<{ mock: boolean }> {
  if (isMockMode()) {
    console.log("[mock enqueue]", job);
    return { mock: true };
  }

  const queueUrl =
    job.type === "email_removal"
      ? process.env.EMAIL_REMOVALS_QUEUE_URL
      : process.env.FORM_REMOVALS_QUEUE_URL;

  if (!queueUrl) {
    throw new Error("Queue URL env vars are not configured");
  }

  await sqs.send(
    new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify(job),
    }),
  );
  return { mock: false };
}
