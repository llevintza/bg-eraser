import { decryptJson, encryptJson, type SubjectPii } from "@bg-eraser/shared";
import { prisma } from "./client.js";

function encryptionKey(): string {
  const key = process.env.PII_ENCRYPTION_KEY;
  if (!key) {
    throw new Error("PII_ENCRYPTION_KEY is required");
  }
  return key;
}

export function encryptSubjectPii(pii: SubjectPii): string {
  return encryptJson(pii, encryptionKey());
}

export function decryptSubjectPii(ciphertext: string): SubjectPii {
  return decryptJson<SubjectPii>(ciphertext, encryptionKey());
}

export async function createSubject(input: {
  ownerId: string;
  displayName: string;
  pii: SubjectPii;
  authorizationText: string;
}) {
  return prisma.subject.create({
    data: {
      ownerId: input.ownerId,
      displayName: input.displayName,
      piiCiphertext: encryptSubjectPii(input.pii),
      authorizedAt: new Date(),
      authorizationText: input.authorizationText,
    },
  });
}

export async function updateSubjectPii(
  subjectId: string,
  ownerId: string,
  pii: SubjectPii,
  displayName?: string,
) {
  const existing = await prisma.subject.findFirst({ where: { id: subjectId, ownerId } });
  if (!existing) {
    throw new Error("Subject not found");
  }
  return prisma.subject.update({
    where: { id: subjectId },
    data: {
      displayName: displayName ?? existing.displayName,
      piiCiphertext: encryptSubjectPii(pii),
    },
  });
}

export async function getSubjectForOwner(subjectId: string, ownerId: string) {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, ownerId },
    include: { removalRequests: { orderBy: { brokerName: "asc" } } },
  });
  if (!subject) return null;
  return {
    ...subject,
    pii: decryptSubjectPii(subject.piiCiphertext),
  };
}

export async function listSubjectsForOwner(ownerId: string) {
  return prisma.subject.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { removalRequests: true } },
      removalRequests: {
        select: { status: true },
      },
    },
  });
}
