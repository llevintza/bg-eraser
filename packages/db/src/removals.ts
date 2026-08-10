import { randomBytes } from "node:crypto";
import type { RemovalStatus } from "@bg-eraser/shared";
import type { Prisma } from "@prisma/client";
import { prisma } from "./client.js";

export function newCorrelationToken(): string {
  return `bg-${randomBytes(6).toString("hex")}`;
}

export async function upsertRemovalRequest(input: {
  subjectId: string;
  brokerSlug: string;
  brokerName: string;
  method: string;
  status?: RemovalStatus;
}) {
  const existing = await prisma.removalRequest.findUnique({
    where: {
      subjectId_brokerSlug: {
        subjectId: input.subjectId,
        brokerSlug: input.brokerSlug,
      },
    },
  });

  if (existing) {
    return prisma.removalRequest.update({
      where: { id: existing.id },
      data: {
        status: input.status ?? "queued",
        lastError: null,
        nextRetryAt: null,
      },
    });
  }

  return prisma.removalRequest.create({
    data: {
      subjectId: input.subjectId,
      brokerSlug: input.brokerSlug,
      brokerName: input.brokerName,
      method: input.method,
      status: input.status ?? "queued",
      correlationToken: newCorrelationToken(),
    },
  });
}

export async function addRemovalEvent(input: {
  removalRequestId: string;
  type: string;
  message?: string;
  metadata?: Record<string, string | number | boolean | null>;
}) {
  return prisma.removalEvent.create({
    data: {
      removalRequestId: input.removalRequestId,
      type: input.type,
      message: input.message,
      metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function updateRemovalStatus(
  removalRequestId: string,
  status: RemovalStatus,
  extras?: {
    lastError?: string | null;
    evidenceKey?: string | null;
    submittedAt?: Date | null;
    completedAt?: Date | null;
    nextRetryAt?: Date | null;
  },
) {
  return prisma.removalRequest.update({
    where: { id: removalRequestId },
    data: {
      status,
      ...extras,
    },
  });
}

export async function listNeedsManual(ownerId: string) {
  return prisma.removalRequest.findMany({
    where: {
      status: "needs_manual",
      subject: { ownerId },
    },
    include: { subject: { select: { id: true, displayName: true } } },
    orderBy: { updatedAt: "desc" },
  });
}

export async function findDueForRecurrence(now = new Date()) {
  return prisma.removalRequest.findMany({
    where: {
      OR: [
        { status: "completed", nextRetryAt: { lte: now } },
        { status: "awaiting_broker", nextRetryAt: { lte: now } },
        { status: "failed", nextRetryAt: { lte: now } },
      ],
    },
  });
}
