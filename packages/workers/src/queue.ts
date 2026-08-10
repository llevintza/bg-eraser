import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import type { EmailRemovalJob, FormRemovalJob, RemovalJob } from "@bg-eraser/shared";
import { isMockMode } from "./env.js";

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? "us-east-1" });

export async function enqueueRemovalJob(job: RemovalJob): Promise<void> {
  if (isMockMode()) {
    console.log("[mock enqueue]", job);
    // Process inline in mock mode so local dashboard demos work
    if (job.type === "email_removal") {
      const { processEmailRemoval } = await import("./email-processor.js");
      await processEmailRemoval(job);
    } else {
      const { processFormRemoval } = await import("./form-processor.js");
      await processFormRemoval(job);
    }
    return;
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
}

export type { EmailRemovalJob, FormRemovalJob };
