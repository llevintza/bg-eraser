import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user) redirect("/dashboard");
  const params = await searchParams;

  return (
    <div className="auth-box panel">
      <Link href="/" className="brand">
        BG <span>Eraser</span>
      </Link>
      <h2 style={{ marginTop: "1.5rem" }}>Sign in</h2>
      <p className="muted">Invite-only magic link. Use an email listed in AUTH_ALLOWED_EMAILS.</p>
      {params.error ? <div className="flash">Sign-in failed ({params.error}).</div> : null}
      <form
        action={async (formData) => {
          "use server";
          const email = String(formData.get("email") ?? "");
          await signIn("nodemailer", { email, redirectTo: "/dashboard" });
        }}
        className="stack"
        style={{ marginTop: "1rem" }}
      >
        <label>
          Email
          <input type="email" name="email" required placeholder="you@example.com" />
        </label>
        <button className="btn" type="submit">
          Email magic link
        </button>
      </form>
    </div>
  );
}
