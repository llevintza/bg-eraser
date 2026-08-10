import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BG Eraser",
  description: "Self-hosted personal data broker removal platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">{children}</div>
      </body>
    </html>
  );
}
