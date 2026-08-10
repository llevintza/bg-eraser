import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Nodemailer from "next-auth/providers/nodemailer";
import { prisma } from "@bg-eraser/db";

function allowedEmails(): Set<string> {
  const raw = process.env.AUTH_ALLOWED_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Nodemailer({
      server: process.env.EMAIL_SERVER
        ? process.env.EMAIL_SERVER
        : {
            host: process.env.SMTP_HOST ?? "localhost",
            port: Number(process.env.SMTP_PORT ?? 1025),
            auth: process.env.SMTP_USER
              ? {
                  user: process.env.SMTP_USER,
                  pass: process.env.SMTP_PASS ?? "",
                }
              : undefined,
          },
      from: process.env.SES_FROM_EMAIL ?? "noreply@example.com",
      ...(process.env.MOCK_WORKERS === "true"
        ? {
            sendVerificationRequest: async ({ identifier, url }) => {
              console.log(`[auth magic link for ${identifier}] ${url}`);
            },
          }
        : {}),
    }),
  ],
  pages: {
    signIn: "/login",
    verifyRequest: "/login/verify",
    error: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      const email = user.email?.toLowerCase();
      if (!email) return false;
      const allow = allowedEmails();
      if (allow.size === 0) {
        console.warn("AUTH_ALLOWED_EMAILS is empty; denying all sign-ins");
        return false;
      }
      return allow.has(email);
    },
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
  trustHost: true,
});
