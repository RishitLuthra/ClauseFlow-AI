import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ClauseFlow AI — Smarter Legal Documents",
    template: "%s | ClauseFlow AI",
  },
  description: "AI-powered legal document generation platform. Draft contracts, analyze risks, and detect dangerous clauses with enterprise-grade AI.",
  keywords: ["legal AI", "contract generation", "clause analysis", "risk detection"],
  openGraph: {
    title: "ClauseFlow AI — Smarter Legal Documents",
    description: "AI-powered legal document generation and risk analysis platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
