import Link from "next/link";
import { auth } from "@/auth";

export default async function HomePage() {
  const session = await auth();

  return (
    <>
      <header className="topnav">
        <Link href="/" className="brand">
          BG <span>Eraser</span>
        </Link>
        <nav className="nav-links">
          {session?.user ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <form action="/api/auth/signout" method="POST">
                <button className="btn secondary" type="submit">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </nav>
      </header>

      <section className="hero">
        <h1>BG Eraser</h1>
        <p>
          Self-hosted removal requests for people-search sites and data brokers. Run it in your own
          AWS account, manage family profiles, and automate email plus form opt-outs.
        </p>
        <div className="actions">
          <Link className="btn" href={session ? "/dashboard" : "/login"}>
            {session ? "Open dashboard" : "Get started"}
          </Link>
        </div>
      </section>

      <div className="grid two" style={{ marginTop: "2rem" }}>
        <div className="panel">
          <h3>Encrypted profiles</h3>
          <p className="muted">
            Store household PII encrypted at rest. Invite-only magic-link login keeps the instance
            private to trusted emails.
          </p>
        </div>
        <div className="panel">
          <h3>Email + Playwright</h3>
          <p className="muted">
            Curated broker catalog drives SES deletion emails and browser form submissions with
            evidence capture.
          </p>
        </div>
        <div className="panel">
          <h3>Recurring cleanup</h3>
          <p className="muted">
            Brokers re-list data. Scheduled jobs re-queue removals on a per-broker cadence.
          </p>
        </div>
        <div className="panel">
          <h3>Manual fallback</h3>
          <p className="muted">
            CAPTCHA-heavy sites surface in a needs-manual queue with deep links for human follow-up.
          </p>
        </div>
      </div>
    </>
  );
}
