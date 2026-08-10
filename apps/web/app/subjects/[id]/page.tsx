import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/session";
import { statusLabel } from "@/lib/copy";
import { dispatchRemovalJob } from "@/lib/dispatch";
import { getEnabledBrokers } from "@bg-eraser/broker-catalog";
import {
  addRemovalEvent,
  getSubjectForOwner,
  prisma,
  upsertRemovalRequest,
} from "@bg-eraser/db";
import type { EmailRemovalJob, FormRemovalJob } from "@bg-eraser/shared";

export default async function SubjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const subject = await getSubjectForOwner(id, user.id);
  if (!subject) notFound();

  const brokers = getEnabledBrokers();

  return (
    <>
      <header className="topnav">
        <Link href="/dashboard" className="brand">
          BG <span>Eraser</span>
        </Link>
        <Link href="/dashboard">Dashboard</Link>
      </header>

      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "0.25rem" }}>
        {subject.displayName}
      </h1>
      <p className="muted">
        {subject.pii.firstName} {subject.pii.lastName} · {subject.pii.emails.join(", ")}
      </p>

      <div className="actions" style={{ margin: "1.25rem 0" }}>
        <form
          action={async () => {
            "use server";
            const currentUser = await requireUser();
            const current = await getSubjectForOwner(id, currentUser.id);
            if (!current) throw new Error("Subject not found");

            for (const broker of getEnabledBrokers()) {
              const request = await upsertRemovalRequest({
                subjectId: current.id,
                brokerSlug: broker.slug,
                brokerName: broker.name,
                method: broker.method,
                status: broker.needsManual ? "needs_manual" : "queued",
              });

              await addRemovalEvent({
                removalRequestId: request.id,
                type: "enqueued",
                message: broker.needsManual
                  ? "Broker requires manual opt-out"
                  : "Queued for automated submission",
              });

              if (broker.needsManual) continue;

              if (broker.method === "email") {
                const job: EmailRemovalJob = {
                  type: "email_removal",
                  removalRequestId: request.id,
                  subjectId: current.id,
                  brokerSlug: broker.slug,
                  correlationToken: request.correlationToken,
                };
                await dispatchRemovalJob(job);
              } else {
                const job: FormRemovalJob = {
                  type: "form_removal",
                  removalRequestId: request.id,
                  subjectId: current.id,
                  brokerSlug: broker.slug,
                  correlationToken: request.correlationToken,
                };
                await dispatchRemovalJob(job);
              }
            }

            redirect(`/subjects/${id}`);
          }}
        >
          <button className="btn" type="submit">
            Start / refresh removals
          </button>
        </form>
      </div>

      <div className="panel">
        <h3>Broker requests ({brokers.length} in catalog)</h3>
        <table>
          <thead>
            <tr>
              <th>Broker</th>
              <th>Method</th>
              <th>Status</th>
              <th>Correlation</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {subject.removalRequests.length === 0 ? (
              <tr>
                <td colSpan={5} className="muted">
                  No requests yet. Click Start removals.
                </td>
              </tr>
            ) : (
              subject.removalRequests.map((req) => (
                <tr key={req.id}>
                  <td>
                    <div>{req.brokerName}</div>
                    <div className="muted" style={{ fontSize: "0.85rem" }}>
                      {req.brokerSlug}
                    </div>
                  </td>
                  <td>{req.method}</td>
                  <td>
                    <span className={`badge ${req.status}`}>{statusLabel(req.status)}</span>
                    {req.lastError ? (
                      <div className="muted" style={{ fontSize: "0.8rem", marginTop: "0.35rem" }}>
                        {req.lastError}
                      </div>
                    ) : null}
                  </td>
                  <td>
                    <code style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>
                      {req.correlationToken}
                    </code>
                  </td>
                  <td>
                    <form
                      action={async () => {
                        "use server";
                        const currentUser = await requireUser();
                        const owned = await prisma.removalRequest.findFirst({
                          where: { id: req.id, subject: { ownerId: currentUser.id } },
                        });
                        if (!owned) throw new Error("Not found");

                        const updated = await upsertRemovalRequest({
                          subjectId: owned.subjectId,
                          brokerSlug: owned.brokerSlug,
                          brokerName: owned.brokerName,
                          method: owned.method,
                          status: "queued",
                        });

                        if (owned.method === "email") {
                          await dispatchRemovalJob({
                            type: "email_removal",
                            removalRequestId: updated.id,
                            subjectId: owned.subjectId,
                            brokerSlug: owned.brokerSlug,
                            correlationToken: updated.correlationToken,
                          });
                        } else {
                          await dispatchRemovalJob({
                            type: "form_removal",
                            removalRequestId: updated.id,
                            subjectId: owned.subjectId,
                            brokerSlug: owned.brokerSlug,
                            correlationToken: updated.correlationToken,
                          });
                        }
                        redirect(`/subjects/${id}`);
                      }}
                    >
                      <button className="btn secondary" type="submit">
                        Retry
                      </button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Stored profile (decrypted for you)</h3>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            fontFamily: "var(--font-mono)",
            fontSize: "0.85rem",
            color: "var(--muted)",
          }}
        >
          {JSON.stringify(subject.pii, null, 2)}
        </pre>
        {subject.authorizedAt ? (
          <p className="muted" style={{ marginBottom: 0 }}>
            Authorized {subject.authorizedAt.toISOString()}
          </p>
        ) : null}
      </div>
    </>
  );
}
