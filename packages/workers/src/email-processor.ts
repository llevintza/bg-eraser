import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { buildRemovalEmail, getBroker } from "@bg-eraser/broker-catalog";
import {
  addRemovalEvent,
  decryptSubjectPii,
  prisma,
  updateRemovalStatus,
} from "@bg-eraser/db";
import type { EmailRemovalJob } from "@bg-eraser/shared";
import { isMockMode, requireEnv } from "./env.js";

const ses = new SESClient({ region: process.env.AWS_REGION ?? "us-east-1" });

export async function processEmailRemoval(job: EmailRemovalJob): Promise<void> {
  const request = await prisma.removalRequest.findUnique({
    where: { id: job.removalRequestId },
    include: { subject: true },
  });
  if (!request) {
    throw new Error(`RemovalRequest ${job.removalRequestId} not found`);
  }

  const broker = getBroker(job.brokerSlug);
  if (!broker || broker.method !== "email") {
    throw new Error(`Broker ${job.brokerSlug} is not an email broker`);
  }

  const pii = decryptSubjectPii(request.subject.piiCiphertext);
  const email = buildRemovalEmail(broker, pii, request.correlationToken);

  let messageId = `mock-${request.correlationToken}`;

  if (isMockMode()) {
    console.log("[mock email]", email.to, email.subject);
  } else {
    const from = requireEnv("SES_FROM_EMAIL");
    const result = await ses.send(
      new SendEmailCommand({
        Source: from,
        Destination: { ToAddresses: [email.to] },
        Message: {
          Subject: { Data: email.subject },
          Body: { Text: { Data: email.body } },
        },
        ConfigurationSetName: process.env.SES_CONFIGURATION_SET || undefined,
      }),
    );
    messageId = result.MessageId ?? messageId;
  }

  const recurrenceDays = broker.recurrenceDays;
  const nextRetryAt = new Date(Date.now() + recurrenceDays * 24 * 60 * 60 * 1000);

  await updateRemovalStatus(request.id, "awaiting_broker", {
    submittedAt: new Date(),
    nextRetryAt,
    lastError: null,
  });

  await addRemovalEvent({
    removalRequestId: request.id,
    type: "email_sent",
    message: `Sent deletion/opt-out email to ${email.to}`,
    metadata: {
      messageId,
      to: email.to,
      subject: email.subject,
      mock: isMockMode(),
    },
  });
}
