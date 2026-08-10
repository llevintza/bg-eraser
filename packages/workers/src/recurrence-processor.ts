import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import { getBroker } from "@bg-eraser/broker-catalog";
import {
  addRemovalEvent,
  findDueForRecurrence,
  updateRemovalStatus,
} from "@bg-eraser/db";
import type { EmailRemovalJob, FormRemovalJob } from "@bg-eraser/shared";
import { isMockMode, requireEnv } from "./env.js";

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? "us-east-1" });

async function enqueue(queueUrl: string, body: unknown) {
  if (isMockMode()) {
    console.log("[mock sqs]", queueUrl, body);
    return;
  }
  await sqs.send(
    new SendMessageCommand({
      QueueUrl: queueUrl,
      MessageBody: JSON.stringify(body),
    }),
  );
}

export async function processRecurrenceScan(): Promise<number> {
  const due = await findDueForRecurrence();
  let enqueued = 0;

  for (const request of due) {
    const broker = getBroker(request.brokerSlug);
    if (!broker || !broker.enabled) continue;

    await updateRemovalStatus(request.id, "queued", {
      lastError: null,
      completedAt: null,
    });
    await addRemovalEvent({
      removalRequestId: request.id,
      type: "recurrence_requeued",
      message: "Re-queued by recurrence schedule",
    });

    if (broker.method === "email") {
      const job: EmailRemovalJob = {
        type: "email_removal",
        removalRequestId: request.id,
        subjectId: request.subjectId,
        brokerSlug: request.brokerSlug,
        correlationToken: request.correlationToken,
      };
      await enqueue(requireEnv("EMAIL_REMOVALS_QUEUE_URL"), job);
    } else {
      const job: FormRemovalJob = {
        type: "form_removal",
        removalRequestId: request.id,
        subjectId: request.subjectId,
        brokerSlug: request.brokerSlug,
        correlationToken: request.correlationToken,
      };
      await enqueue(requireEnv("FORM_REMOVALS_QUEUE_URL"), job);
    }
    enqueued += 1;
  }

  return enqueued;
}
