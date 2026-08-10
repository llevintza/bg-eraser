import type { S3Event, S3Handler } from "aws-lambda";
import { processInboundEmailObject } from "./inbound-mail-processor.js";

export const handler: S3Handler = async (event: S3Event) => {
  for (const record of event.Records) {
    await processInboundEmailObject(record.s3.bucket.name, decodeURIComponent(record.s3.object.key));
  }
};

export default handler;
