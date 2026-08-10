import Link from "next/link";

export default function VerifyPage() {
  return (
    <div className="auth-box panel">
      <h2>Check your email</h2>
      <p className="muted">
        A magic link was sent (or printed to the server log in mock mode). Open it to finish signing
        in.
      </p>
      <Link href="/login">Back to login</Link>
    </div>
  );
}
