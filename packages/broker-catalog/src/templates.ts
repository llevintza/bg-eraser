import type { SubjectPii } from "@bg-eraser/shared";

const TOKEN_RE = /\{\{\s*([\w.]+)\s*\}\}/g;

function lookup(subject: SubjectPii, path: string): string {
  const primaryEmail = subject.emails[0] ?? "";
  const primaryPhone = subject.phones[0] ?? "";
  const address = subject.addresses[0];

  const map: Record<string, string> = {
    "subject.firstName": subject.firstName,
    "subject.lastName": subject.lastName,
    "subject.middleName": subject.middleName ?? "",
    "subject.fullName": [subject.firstName, subject.middleName, subject.lastName]
      .filter(Boolean)
      .join(" "),
    "subject.email": primaryEmail,
    "subject.phone": primaryPhone,
    "subject.dateOfBirth": subject.dateOfBirth ?? "",
    "subject.address.line1": address?.line1 ?? "",
    "subject.address.line2": address?.line2 ?? "",
    "subject.address.city": address?.city ?? "",
    "subject.address.region": address?.region ?? "",
    "subject.address.postalCode": address?.postalCode ?? "",
    "subject.address.country": address?.country ?? "",
    "subject.address.full": address
      ? [address.line1, address.line2, `${address.city}, ${address.region} ${address.postalCode}`, address.country]
          .filter(Boolean)
          .join(", ")
      : "",
  };

  return map[path] ?? "";
}

export function renderTemplate(template: string, subject: SubjectPii): string {
  return template.replace(TOKEN_RE, (_match, path: string) => lookup(subject, path));
}

export function renderFieldMap(
  fields: Record<string, string>,
  subject: SubjectPii,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    out[key] = renderTemplate(value, subject);
  }
  return out;
}
