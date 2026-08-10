import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listNeedsManual, listSubjectsForOwner } from "@bg-eraser/db";
import { signOut } from "@/auth";

function summarize(statuses: { status: string }[]) {
  const total = statuses.length;
  const completed = statuses.filter((s) => s.status === "completed").length;
  const manual = statuses.filter((s) => s.status === "needs_manual").length;
  const failed = statuses.filter((s) => s.status === "failed").length;
  return { total, completed, manual, failed };
}

export default async function DashboardPage() {
  const user = await requireUser();
  const subjects = await listSubjectsForOwner(user.id);
  const manual = await listNeedsManual(user.id);

  return (
    <>
      <header className="topnav">
        <Link href="/" className="brand">
          BG <span>Eraser</span>
        </Link>
        <nav className="nav-links">
          <span className="muted">{user.email}</span>
          <Link href="/subjects/new">New profile</Link>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button className="btn secondary" type="submit">
              Sign out
            </button>
          </form>
        </nav>
      </header>

      <h1 style={{ fontFamily: "var(--font-display)", marginBottom: "0.5rem" }}>Dashboard</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Manage household profiles and track broker removal requests.
      </p>

      {manual.length > 0 ? (
        <div className="panel" style={{ marginTop: "1.5rem" }}>
          <h3>Needs manual attention</h3>
          <table>
            <thead>
              <tr>
                <th>Profile</th>
                <th>Broker</th>
                <th>Error</th>
              </tr>
            </thead>
            <tbody>
              {manual.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/subjects/${item.subject.id}`}>{item.subject.displayName}</Link>
                  </td>
                  <td>{item.brokerName}</td>
                  <td className="muted">{item.lastError ?? "Manual opt-out required"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="panel" style={{ marginTop: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
          <h3>Profiles</h3>
          <Link className="btn" href="/subjects/new">
            Add profile
          </Link>
        </div>
        {subjects.length === 0 ? (
          <p className="muted">No profiles yet. Create one to start removals.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Requests</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((subject) => {
                const stats = summarize(subject.removalRequests);
                return (
                  <tr key={subject.id}>
                    <td>
                      <Link href={`/subjects/${subject.id}`}>{subject.displayName}</Link>
                    </td>
                    <td>{stats.total}</td>
                    <td className="muted">
                      {stats.completed} done
                      {stats.manual ? ` · ${stats.manual} manual` : ""}
                      {stats.failed ? ` · ${stats.failed} failed` : ""}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
