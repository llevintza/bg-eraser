import type { ScheduledHandler } from "aws-lambda";
import { processRecurrenceScan } from "./recurrence-processor.js";

export const handler: ScheduledHandler = async () => {
  const count = await processRecurrenceScan();
  console.log(`Recurrence scan enqueued ${count} jobs`);
};

export default handler;
