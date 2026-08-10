export const AUTHORIZATION_TEXT = `I authorize this self-hosted BG Eraser instance to act as my authorized agent (or as agent for the household member identified in this profile) for the limited purpose of submitting personal information deletion and opt-out requests to data brokers and people-search services.

I understand that:
- This software is provided as-is and does not constitute legal advice.
- Broker websites change and automated submissions may fail or require manual follow-up.
- I am responsible for the accuracy of the personal information I provide.
- Recurring requests may be sent on a schedule to address re-listing.

I confirm I have authority to make this request for the named individual.`;

export function statusLabel(status: string): string {
  switch (status) {
    case "queued":
      return "Queued";
    case "submitted":
      return "Submitted";
    case "awaiting_broker":
      return "Awaiting broker";
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "needs_manual":
      return "Needs manual";
    default:
      return status;
  }
}
