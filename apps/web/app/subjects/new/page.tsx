import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { AUTHORIZATION_TEXT } from "@/lib/copy";
import { createSubject } from "@bg-eraser/db";
import type { SubjectPii } from "@bg-eraser/shared";

export default async function NewSubjectPage() {
  await requireUser();

  return (
    <>
      <header className="topnav">
        <Link href="/dashboard" className="brand">
          BG <span>Eraser</span>
        </Link>
        <Link href="/dashboard">Back</Link>
      </header>

      <h1 style={{ fontFamily: "var(--font-display)" }}>New profile</h1>
      <p className="muted">PII is encrypted before it is written to the database.</p>

      <form
        className="panel"
        style={{ marginTop: "1.25rem" }}
        action={async (formData) => {
          "use server";
          const user = await requireUser();
          const pii: SubjectPii = {
            firstName: String(formData.get("firstName") ?? "").trim(),
            lastName: String(formData.get("lastName") ?? "").trim(),
            middleName: String(formData.get("middleName") ?? "").trim() || undefined,
            emails: String(formData.get("emails") ?? "")
              .split(",")
              .map((e) => e.trim())
              .filter(Boolean),
            phones: String(formData.get("phones") ?? "")
              .split(",")
              .map((e) => e.trim())
              .filter(Boolean),
            dateOfBirth: String(formData.get("dateOfBirth") ?? "").trim() || undefined,
            aliases: String(formData.get("aliases") ?? "")
              .split(",")
              .map((e) => e.trim())
              .filter(Boolean),
            addresses: [
              {
                line1: String(formData.get("line1") ?? "").trim(),
                line2: String(formData.get("line2") ?? "").trim() || undefined,
                city: String(formData.get("city") ?? "").trim(),
                region: String(formData.get("region") ?? "").trim(),
                postalCode: String(formData.get("postalCode") ?? "").trim(),
                country: String(formData.get("country") ?? "US").trim(),
              },
            ].filter((a) => a.line1 && a.city),
          };

          if (!pii.firstName || !pii.lastName || pii.emails.length === 0) {
            throw new Error("First name, last name, and at least one email are required");
          }

          const authorized = formData.get("authorized") === "on";
          if (!authorized) {
            throw new Error("Authorization acknowledgment is required");
          }

          const displayName =
            String(formData.get("displayName") ?? "").trim() ||
            `${pii.firstName} ${pii.lastName}`;

          const subject = await createSubject({
            ownerId: user.id,
            displayName,
            pii,
            authorizationText: AUTHORIZATION_TEXT,
          });

          redirect(`/subjects/${subject.id}`);
        }}
      >
        <div className="grid two">
          <label>
            Display name
            <input name="displayName" placeholder="Jane Public" />
          </label>
          <label>
            Date of birth (optional)
            <input name="dateOfBirth" placeholder="1990-01-15" />
          </label>
          <label>
            First name
            <input name="firstName" required />
          </label>
          <label>
            Middle name
            <input name="middleName" />
          </label>
          <label>
            Last name
            <input name="lastName" required />
          </label>
          <label>
            Aliases (comma-separated)
            <input name="aliases" placeholder="J. Public" />
          </label>
          <label>
            Emails (comma-separated)
            <input name="emails" required placeholder="jane@example.com" />
          </label>
          <label>
            Phones (comma-separated)
            <input name="phones" placeholder="+1-555-0100" />
          </label>
          <label>
            Address line 1
            <input name="line1" />
          </label>
          <label>
            Address line 2
            <input name="line2" />
          </label>
          <label>
            City
            <input name="city" />
          </label>
          <label>
            Region / state
            <input name="region" />
          </label>
          <label>
            Postal code
            <input name="postalCode" />
          </label>
          <label>
            Country
            <input name="country" defaultValue="US" />
          </label>
        </div>

        <div className="panel" style={{ marginTop: "1rem", background: "var(--bg-soft)" }}>
          <h3>Authorization</h3>
          <p className="muted" style={{ whiteSpace: "pre-wrap", fontSize: "0.9rem" }}>
            {AUTHORIZATION_TEXT}
          </p>
          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input type="checkbox" name="authorized" required style={{ width: "auto" }} />
            I agree to the authorization above
          </label>
        </div>

        <div className="actions" style={{ marginTop: "1rem" }}>
          <button className="btn" type="submit">
            Save encrypted profile
          </button>
        </div>
      </form>
    </>
  );
}
