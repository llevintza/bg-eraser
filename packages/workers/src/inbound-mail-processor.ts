import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { addRemovalEvent, prisma, updateRemovalStatus } from "@bg-eraser/db";

const s3 = new S3Client({ region: process.env.AWS_REGION ?? "us-east-1" });

const CORRELATION_RE = /\b(bg-[a-f0-9]{12})\b/i;

export function extractCorrelation(text: string): string | null {
  const match = text.match(CORRELATION_RE);
  return match ? match[1].toLowerCase() : null;
}

export async function processInboundEmailObject(bucket: string, key: string): Promise<void> {
  const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  const raw = (await obj.Body?.transformToString()) ?? "";
  const snippet = raw.slice(0, 4000);
  const subjectLine = raw.match(/^Subject:\s*(.+)$/im)?.[1] ?? null;
  const fromAddress = raw.match(/^From:\s*(.+)$/im)?.[1] ?? null;
  const toAddress = raw.match(/^To:\s*(.+)$/im)?.[1] ?? null;
  const correlation = extractCorrelation(`${subjectLine ?? ""}\n${snippet}`);

  let matchedRequestId: string | null = null;
  if (correlation) {
    const request = await prisma.removalRequest.findUnique({
      where: { correlationToken: correlation },
    });
    if (request) {
      matchedRequestId = request.id;
      await updateRemovalStatus(request.id, "completed", {
        completedAt: new Date(),
      });
      await addRemovalEvent({
        removalRequestId: request.id,
        type: "broker_reply",
        message: `Inbound reply matched correlation ${correlation}`,
        metadata: { s3Key: key, fromAddress, subjectLine },
      });
    }
  }

  await prisma.inboundEmail.create({
    data: {
      s3Key: key,
      fromAddress,
      toAddress,
      subject: subjectLine,
      correlation,
      matchedRequestId,
      rawSnippet: snippet,
    },
  });
}
