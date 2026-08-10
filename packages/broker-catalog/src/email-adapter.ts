import type { SubjectPii } from "@bg-eraser/shared";
import type { BrokerDefinition } from "./schema.js";
import { renderTemplate } from "./templates.js";

export interface RemovalEmailContent {
  to: string;
  subject: string;
  body: string;
}

export function buildRemovalEmail(
  broker: BrokerDefinition,
  subject: SubjectPii,
  correlationToken: string,
): RemovalEmailContent {
  if (!broker.privacyEmail) {
    throw new Error(`Broker ${broker.slug} has no privacyEmail`);
  }

  const fullName = [subject.firstName, subject.middleName, subject.lastName]
    .filter(Boolean)
    .join(" ");
  const email = subject.emails[0] ?? "";
  const address = subject.addresses[0]
    ? [
        subject.addresses[0].line1,
        subject.addresses[0].line2,
        `${subject.addresses[0].city}, ${subject.addresses[0].region} ${subject.addresses[0].postalCode}`,
        subject.addresses[0].country,
      ]
        .filter(Boolean)
        .join("\n")
    : "(not provided)";

  const body = `To: Privacy / Compliance Team at ${broker.name}

I am exercising my rights under applicable privacy laws (including the California Consumer Privacy Act / CPRA and, where applicable, the GDPR) to request deletion of my personal information and to opt out of the sale or sharing of my personal information.

Please delete all personal information you hold about me and confirm once complete.

Identity details:
- Full name: ${fullName}
- Email: ${email}
- Phone: ${subject.phones[0] ?? "(not provided)"}
- Address:
${address}
${subject.aliases?.length ? `- Aliases: ${subject.aliases.join(", ")}` : ""}
${subject.dateOfBirth ? `- Date of birth: ${subject.dateOfBirth}` : ""}

Correlation token (please include in your reply): ${correlationToken}

This request is made by or on behalf of the individual identified above. Please respond within the timeframe required by law.

Sincerely,
${fullName}
`;

  return {
    to: broker.privacyEmail,
    subject: `Personal data deletion / opt-out request — ${fullName} [${correlationToken}]`,
    body: renderTemplate(body, subject),
  };
}
