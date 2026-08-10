export type RemovalStatus =
  | "queued"
  | "submitted"
  | "awaiting_broker"
  | "completed"
  | "failed"
  | "needs_manual";

export type BrokerMethod = "email" | "form";

export interface SubjectPii {
  firstName: string;
  lastName: string;
  middleName?: string;
  emails: string[];
  phones: string[];
  addresses: SubjectAddress[];
  dateOfBirth?: string;
  aliases?: string[];
}

export interface SubjectAddress {
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface EmailRemovalJob {
  type: "email_removal";
  removalRequestId: string;
  subjectId: string;
  brokerSlug: string;
  correlationToken: string;
}

export interface FormRemovalJob {
  type: "form_removal";
  removalRequestId: string;
  subjectId: string;
  brokerSlug: string;
  correlationToken: string;
}

export type RemovalJob = EmailRemovalJob | FormRemovalJob;

export interface RecurrenceJob {
  type: "recurrence_scan";
}

export const REMOVAL_STATUSES: RemovalStatus[] = [
  "queued",
  "submitted",
  "awaiting_broker",
  "completed",
  "failed",
  "needs_manual",
];
