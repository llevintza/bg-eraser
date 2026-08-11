"use server";

import { getBroker } from "@unlistd/broker-catalog";
import { addRemovalEvent, updateRemovalStatus } from "@unlistd/db";
import { enqueueRemovalJob, isMockMode } from "@unlistd/jobs";
import type { EmailRemovalJob, FormRemovalJob, RemovalJob } from "@unlistd/shared";

async function applyMockSuccess(job: RemovalJob): Promise<void> {
  const broker = getBroker(job.brokerSlug);
  const days = broker?.recurrenceDays ?? 60;
  const nextRetryAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  if (broker?.needsManual) {
    await updateRemovalStatus(job.removalRequestId, "needs_manual", {
      lastError: broker.notes ?? "Broker requires manual opt-out",
    });
    await addRemovalEvent({
      removalRequestId: job.removalRequestId,
      type: "needs_manual",
      message: broker.notes ?? "Marked for manual handling",
      metadata: { mock: true, optOutUrl: broker.optOutUrl ?? "" },
    });
    return;
  }

  await updateRemovalStatus(job.removalRequestId, "awaiting_broker", {
    submittedAt: new Date(),
    nextRetryAt,
    lastError: null,
  });
  await addRemovalEvent({
    removalRequestId: job.removalRequestId,
    type: job.type === "email_removal" ? "email_sent" : "form_submitted",
    message: `Mock ${job.type} completed`,
    metadata: { mock: true },
  });
}

export async function dispatchRemovalJob(job: EmailRemovalJob | FormRemovalJob): Promise<void> {
  const result = await enqueueRemovalJob(job);
  if (result.mock || isMockMode()) {
    await applyMockSuccess(job);
  }
}
