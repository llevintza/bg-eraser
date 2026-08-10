import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { buildFormPlan, getBroker, type SuccessDetector } from "@bg-eraser/broker-catalog";
import {
  addRemovalEvent,
  decryptSubjectPii,
  prisma,
  updateRemovalStatus,
} from "@bg-eraser/db";
import type { FormRemovalJob } from "@bg-eraser/shared";
import { chromium, type Page } from "playwright";
import { isMockMode, requireEnv } from "./env.js";

const s3 = new S3Client({ region: process.env.AWS_REGION ?? "us-east-1" });

async function detectSuccess(page: Page, detector?: SuccessDetector): Promise<boolean> {
  if (!detector) return true;
  if (detector.type === "text_includes") {
    const text = await page.locator("body").innerText();
    return text.toLowerCase().includes(detector.value.toLowerCase());
  }
  if (detector.type === "url_includes") {
    return page.url().includes(detector.value);
  }
  if (detector.type === "selector_exists") {
    return (await page.locator(detector.value).count()) > 0;
  }
  return false;
}

async function uploadEvidence(
  key: string,
  body: Buffer | string,
  contentType: string,
): Promise<string> {
  if (isMockMode()) {
    console.log("[mock s3]", key, contentType, typeof body === "string" ? body.length : body.length);
    return key;
  }
  const bucket = requireEnv("EVIDENCE_BUCKET");
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ServerSideEncryption: "aws:kms",
    }),
  );
  return key;
}

export async function processFormRemoval(job: FormRemovalJob): Promise<void> {
  const request = await prisma.removalRequest.findUnique({
    where: { id: job.removalRequestId },
    include: { subject: true },
  });
  if (!request) {
    throw new Error(`RemovalRequest ${job.removalRequestId} not found`);
  }

  const broker = getBroker(job.brokerSlug);
  if (!broker || broker.method !== "form") {
    throw new Error(`Broker ${job.brokerSlug} is not a form broker`);
  }

  const pii = decryptSubjectPii(request.subject.piiCiphertext);
  const plan = buildFormPlan(broker, pii);

  if (plan.needsManual) {
    await updateRemovalStatus(request.id, "needs_manual", {
      lastError: plan.notes ?? "Broker requires manual opt-out",
    });
    await addRemovalEvent({
      removalRequestId: request.id,
      type: "needs_manual",
      message: plan.notes ?? "Marked for manual handling",
      metadata: { optOutUrl: plan.optOutUrl ?? "" },
    });
    return;
  }

  if (isMockMode()) {
    const evidenceKey = `evidence/${request.id}/mock.txt`;
    await uploadEvidence(evidenceKey, `Mock form submission for ${broker.slug}`, "text/plain");
    const nextRetryAt = new Date(Date.now() + broker.recurrenceDays * 24 * 60 * 60 * 1000);
    await updateRemovalStatus(request.id, "awaiting_broker", {
      submittedAt: new Date(),
      evidenceKey,
      nextRetryAt,
      lastError: null,
    });
    await addRemovalEvent({
      removalRequestId: request.id,
      type: "form_submitted",
      message: `Mock Playwright submission for ${broker.name}`,
      metadata: { mock: true, steps: plan.steps.length },
    });
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  let evidenceKey: string | undefined;

  try {
    for (const step of plan.steps) {
      switch (step.action) {
        case "goto":
          await page.goto(step.url, { waitUntil: "domcontentloaded", timeout: 60_000 });
          break;
        case "fill":
          await page.locator(step.selector).first().fill(step.value, { timeout: 15_000 });
          break;
        case "select":
          await page.locator(step.selector).first().selectOption(step.value, { timeout: 15_000 });
          break;
        case "check":
          await page.locator(step.selector).first().check({ timeout: 15_000 });
          break;
        case "click":
          await page.locator(step.selector).first().click({ timeout: 15_000 });
          break;
        case "wait_for":
          await page.locator(step.selector).first().waitFor({
            timeout: step.timeoutMs ?? 15_000,
          });
          break;
      }
    }

    await page.waitForTimeout(1500);
    const screenshot = await page.screenshot({ fullPage: true });
    const html = await page.content();
    evidenceKey = `evidence/${request.id}/${Date.now()}`;
    await uploadEvidence(`${evidenceKey}.png`, screenshot, "image/png");
    await uploadEvidence(`${evidenceKey}.html`, html, "text/html");

    const ok = await detectSuccess(page, plan.success);
    const nextRetryAt = new Date(Date.now() + broker.recurrenceDays * 24 * 60 * 60 * 1000);

    if (!ok) {
      await updateRemovalStatus(request.id, "needs_manual", {
        submittedAt: new Date(),
        evidenceKey: `${evidenceKey}.png`,
        lastError: "Success detector did not match; review evidence",
      });
      await addRemovalEvent({
        removalRequestId: request.id,
        type: "form_uncertain",
        message: "Form ran but success criteria not detected",
        metadata: { evidenceKey, url: page.url() },
      });
      return;
    }

    await updateRemovalStatus(request.id, "awaiting_broker", {
      submittedAt: new Date(),
      evidenceKey: `${evidenceKey}.png`,
      nextRetryAt,
      lastError: null,
    });
    await addRemovalEvent({
      removalRequestId: request.id,
      type: "form_submitted",
      message: `Playwright submission completed for ${broker.name}`,
      metadata: { evidenceKey, url: page.url() },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await updateRemovalStatus(request.id, "failed", {
      lastError: message,
      nextRetryAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await addRemovalEvent({
      removalRequestId: request.id,
      type: "form_failed",
      message,
    });
    throw err;
  } finally {
    await browser.close();
  }
}
