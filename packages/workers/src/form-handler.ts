import type { SQSEvent, SQSHandler } from "aws-lambda";
import type { FormRemovalJob } from "@bg-eraser/shared";
import { processFormRemoval } from "./form-processor.js";

export const handler: SQSHandler = async (event: SQSEvent) => {
  for (const record of event.Records) {
    const job = JSON.parse(record.body) as FormRemovalJob;
    if (job.type !== "form_removal") {
      throw new Error(`Unexpected job type: ${(job as { type?: string }).type}`);
    }
    await processFormRemoval(job);
  }
};

export default handler;
