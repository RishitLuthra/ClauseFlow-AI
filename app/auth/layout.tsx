import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex" style={{ background: "var(--background)" }}>
      {/* Left branding panel */}
      <div
        className="hidden lg:flex flex-col justify-between p-12 w-1/2"
        style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.08) 100%)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <Link href="/" className="text-xl font-bold text-white" style={{ fontFamily: "Syne, sans-serif" }}>
            ClauseFlow AI
          </Link>
        </div>

        <div>
          <blockquote className="text-3xl font-bold text-white leading-tight mb-6" style={{ fontFamily: "Syne, sans-serif" }}>
            &ldquo;ClauseFlow AI saved us from a contract clause that would have cost us $400,000.&rdquo;
          </blockquote>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              SC
            </div>
            <div>
              <div className="text-white font-semibold text-sm">Sarah Chen</div>
              <div className="text-white/40 text-xs">General Counsel, TechCorp</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-white/30">
          <span>🔒 SOC2 Compliant</span>
          <span>🛡 Encrypted</span>
          <span>🌐 GDPR Ready</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <Link href="/" className="text-lg font-bold text-white" style={{ fontFamily: "Syne, sans-serif" }}>ClauseFlow AI</Link>
        </div>
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
