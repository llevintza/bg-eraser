import type { SQSEvent, SQSHandler } from "aws-lambda";
import type { EmailRemovalJob } from "@bg-eraser/shared";
import { processEmailRemoval } from "./email-processor.js";

export const handler: SQSHandler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const job = JSON.parse(record.body) as EmailRemovalJob;
    if (job.type !== "email_removal") {
      throw new Error(`Unexpected job type: ${(job as { type?: string }).type}`);
    }
    await processEmailRemoval(job);
  }
};

export default handler;
