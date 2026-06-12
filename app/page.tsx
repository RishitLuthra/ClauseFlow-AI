"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, Zap, FileText, Brain, Search, Download, ChevronRight, Check, Star, ArrowRight, Sparkles, Lock, Globe, BarChart3, AlertTriangle, CheckCircle2, XCircle, Menu, X } from "lucide-react";

function BackgroundOrbs() {
  return (
    <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      <div style={{ position: "absolute", top: "-10rem", left: "-10rem", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)", filter: "blur(60px)", animation: "pulse 8s ease-in-out infinite" }} />
      <div style={{ position: "absolute", top: "30%", right: "-10rem", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.2) 0%, transparent 70%)", filter: "blur(60px)", animation: "pulse 10s ease-in-out infinite reverse" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)", backgroundSize: "50px 50px" }} />
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, transition: "all 0.3s", background: scrolled ? "rgba(7,10,25,0.85)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles style={{ width: "18px", height: "18px", color: "white" }} />
          </div>
          <span style={{ fontSize: "20px", fontWeight: "700", color: "white", fontFamily: "Syne, sans-serif" }}>
            ClauseFlow <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Link href="/auth/login" className="btn-ghost" style={{ fontSize: "14px", padding: "8px 20px" }}>Sign in</Link>
          <Link href="/auth/signup" className="btn-primary" style={{ fontSize: "14px", padding: "8px 20px" }}>Get started free</Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", paddingTop: "80px", paddingBottom: "80px", padding: "120px 24px 80px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "8px 16px", borderRadius: "100px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)", fontSize: "13px", color: "rgba(165,180,252,0.9)", marginBottom: "32px" }}>
          <Sparkles style={{ width: "14px", height: "14px" }} />
          Powered by GPT-4 Turbo + RAG
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34d399", animation: "pulse 2s infinite" }} />
          <span style={{ color: "#34d399" }}>Live</span>
        </div>
        <h1 style={{ fontSize: "clamp(48px, 8vw, 88px)", fontWeight: "800", fontFamily: "Syne, sans-serif", letterSpacing: "-0.03em", lineHeight: "1.05", marginBottom: "24px", color: "white" }}>
          Smarter legal<br />
          <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa, #818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>documents</span><br />
          powered by AI.
        </h1>
        <p style={{ fontSize: "18px", color: "rgba(255,255,255,0.5)", maxWidth: "600px", margin: "0 auto 48px", lineHeight: "1.7" }}>
          Generate professional contracts, detect risky clauses, and get AI-powered legal insights — all in seconds. Built for modern teams that move fast.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "12px", marginBottom: "48px" }}>
          <Link href="/auth/signup" className="btn-primary" style={{ fontSize: "16px", padding: "14px 32px" }}>
            <Zap style={{ width: "18px", height: "18px" }} />
            Start generating contracts
            <ArrowRight style={{ width: "16px", height: "16px" }} />
          </Link>
          <a href="#features" className="btn-ghost" style={{ fontSize: "16px", padding: "14px 32px" }}>
            <FileText style={{ width: "18px", height: "18px" }} />
            See how it works
          </a>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "24px", fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>
          <span>✦ 2,400+ legal teams</span>
          <span>✦ 4.9/5 rating</span>
          <span>✦ 98% accuracy</span>
          <span>✦ SOC2 compliant</span>
        </div>
        
        {/* App preview */}
        <div style={{ marginTop: "60px", borderRadius: "20px", overflow: "hidden", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(99,102,241,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "rgba(239,68,68,0.6)" }} />
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "rgba(245,158,11,0.6)" }} />
            <span style={{ width: "12px", height: "12px", borderRadius: "50%", background: "rgba(16,185,129,0.6)" }} />
            <div style={{ flex: 1, margin: "0 16px", background: "rgba(255,255,255,0.04)", borderRadius: "8px", padding: "6px 16px", fontSize: "11px", color: "rgba(255,255,255,0.25)", textAlign: "center" }}>clauseflow.ai/dashboard</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", minHeight: "300px" }}>
            <div style={{ borderRight: "1px solid rgba(255,255,255,0.05)", padding: "20px 16px" }}>
              {["Dashboard", "Contracts", "Analysis", "History", "Settings"].map((item, i) => (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 12px", borderRadius: "8px", fontSize: "12px", marginBottom: "2px", background: i === 1 ? "rgba(99,102,241,0.15)" : "transparent", color: i === 1 ? "#818cf8" : "rgba(255,255,255,0.35)" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: i === 1 ? "#6366f1" : "rgba(255,255,255,0.15)" }} />
                  {item}
                </div>
              ))}
            </div>
            <div style={{ padding: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                <div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginBottom: "4px" }}>AI generating...</div>
                  <div style={{ fontSize: "16px", fontWeight: "600", color: "white", fontFamily: "Syne, sans-serif" }}>NDA — TechCorp × VentureAI</div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <span style={{ background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)", borderRadius: "6px", padding: "2px 8px", fontSize: "11px" }}>Safe</span>
                  <span style={{ background: "rgba(245,158,11,0.1)", color: "#fbbf24", border: "1px solid rgba(245,158,11,0.2)", borderRadius: "6px", padding: "2px 8px", fontSize: "11px" }}>2 Medium</span>
                </div>
              </div>
              {[100, 75, 90, 60, 80].map((w, i) => (
                <div key={i} style={{ height: "10px", background: "rgba(255,255,255,0.04)", borderRadius: "4px", marginBottom: "10px", width: `${w}%`, overflow: "hidden" }}>
                  {i < 2 && <div style={{ height: "100%", width: "60%", background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.3), transparent)", animation: "shimmer 2s infinite", backgroundSize: "200% 100%" }} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const features = [
  { icon: Brain, title: "AI Contract Drafting", desc: "Describe your agreement in plain English. Our AI generates complete, legally structured contracts with all standard clauses.", grad: "#6366f1, #8b5cf6" },
  { icon: AlertTriangle, title: "Risk Detection", desc: "Automatically identify high-risk clauses, vague language, unfair terms, and compliance issues across your entire document.", grad: "#ef4444, #ec4899" },
  { icon: Shield, title: "Clause Intelligence", desc: "Deep analysis of each clause with risk scoring, legal explanations, and comparison against industry-standard clauses.", grad: "#3b82f6, #06b6d4" },
  { icon: Sparkles, title: "Safer Alternatives", desc: "Get AI-generated, balanced alternatives for every risky clause. Protect all parties with compliance-friendly language.", grad: "#10b981, #14b8a6" },
  { icon: Search, title: "RAG-Powered Search", desc: "Our retrieval system searches thousands of legal precedents to ground every generated clause in real legal practice.", grad: "#f59e0b, #f97316" },
  { icon: Download, title: "PDF Export", desc: "Export polished, professionally formatted contracts as PDF with embedded risk reports and your brand identity.", grad: "#8b5cf6, #6366f1" },
];

function Features() {
  return (
    <section id="features" style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "60px" }}>
          <h2 style={{ fontSize: "clamp(36px, 5vw, 52px)", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "16px", letterSpacing: "-0.02em" }}>
            Enterprise legal intelligence,{" "}
            <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>minus the firm.</span>
          </h2>
          <p style={{ fontSize: "17px", color: "rgba(255,255,255,0.45)", maxWidth: "500px", margin: "0 auto" }}>Six powerful capabilities built into one streamlined platform.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} style={{ padding: "28px", borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", transition: "all 0.3s", cursor: "default" }}
                onMouseEnter={e => { Object.assign((e.currentTarget as HTMLElement).style, { background: "rgba(255,255,255,0.04)", borderColor: "rgba(99,102,241,0.3)", transform: "translateY(-2px)", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }); }}
                onMouseLeave={e => { Object.assign((e.currentTarget as HTMLElement).style, { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)", transform: "translateY(0)", boxShadow: "none" }); }}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: `linear-gradient(135deg, ${f.grad})`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "16px" }}>
                  <Icon style={{ width: "24px", height: "24px", color: "white" }} />
                </div>
                <h3 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "8px" }}>{f.title}</h3>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", lineHeight: "1.6" }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RiskPreview() {
  const risks = [
    { level: "high", color: "#f87171", bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)", label: "High Risk", clause: "Party A shall have unlimited and irrevocable rights to use Party B's intellectual property in perpetuity without compensation.", issue: "Unlimited IP rights assignment without compensation", alt: "Party A is granted a limited, non-exclusive license to use Party B's IP solely for the purposes outlined in this Agreement, subject to ongoing royalty payments as defined in Schedule A." },
    { level: "medium", color: "#fbbf24", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", label: "Medium Risk", clause: "Either party may terminate this agreement with reasonable notice.", issue: "Vague termination clause — 'reasonable notice' is undefined", alt: "Either party may terminate this Agreement by providing thirty (30) days written notice to the other party." },
    { level: "safe", color: "#34d399", bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)", label: "Safe", clause: "This Agreement shall be governed by the laws of the State of Delaware, United States.", issue: "Standard governing law clause", alt: null },
  ];
  return (
    <section style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", letterSpacing: "-0.02em" }}>
            Every clause analyzed.<br />
            <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Every risk exposed.</span>
          </h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {risks.map((r, i) => (
            <div key={i} style={{ borderRadius: "16px", padding: "24px", background: r.bg, border: `1px solid ${r.border}` }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                <span style={{ background: r.bg, color: r.color, border: `1px solid ${r.border}`, borderRadius: "8px", padding: "4px 12px", fontSize: "12px", fontWeight: "600", flexShrink: 0 }}>{r.label}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: "13px", fontFamily: "monospace", color: "rgba(255,255,255,0.65)", background: "rgba(0,0,0,0.2)", padding: "12px", borderRadius: "8px", marginBottom: "8px" }}>"{r.clause}"</p>
                  <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)", marginBottom: "12px" }}>{r.issue}</p>
                  {r.alt && (
                    <div style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: "8px", padding: "12px" }}>
                      <div style={{ fontSize: "11px", color: "#34d399", fontWeight: "600", marginBottom: "4px" }}>✦ Safer alternative</div>
                      <p style={{ fontSize: "12px", fontFamily: "monospace", color: "rgba(255,255,255,0.5)" }}>{r.alt}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const testimonials = [
  { quote: "ClauseFlow AI cut our contract review time from 3 days to 45 minutes. The risk analysis alone saved us from a clause that would have cost us $400K.", author: "Sarah Chen", role: "General Counsel, Series B SaaS", avatar: "SC" },
  { quote: "We reviewed 200+ vendor contracts last quarter using ClauseFlow. The AI catches things our paralegals miss. It's like having a senior attorney on call 24/7.", author: "Marcus Williams", role: "VP Legal Operations, Fortune 500", avatar: "MW" },
  { quote: "As a solo founder, I couldn't afford a lawyer for every agreement. ClauseFlow gives me enterprise-grade legal intelligence at a fraction of the cost.", author: "Priya Nair", role: "Founder & CEO, FinTech startup", avatar: "PN" },
];

function Testimonials() {
  return (
    <section style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <h2 style={{ textAlign: "center", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "48px" }}>Trusted by legal teams everywhere</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
          {testimonials.map((t) => (
            <div key={t.author} style={{ padding: "28px", borderRadius: "16px", background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ display: "flex", gap: "2px", marginBottom: "16px" }}>
                {[1,2,3,4,5].map(i => <Star key={i} style={{ width: "14px", height: "14px", fill: "#f59e0b", color: "#f59e0b" }} />)}
              </div>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", lineHeight: "1.7", marginBottom: "20px" }}>"{t.quote}"</p>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px", fontWeight: "700", color: "white" }}>{t.avatar}</div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: "600", color: "white" }}>{t.author}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const plans = [
  { name: "Free", price: "$0", period: "forever", desc: "Perfect for individuals exploring AI legal tools", features: ["5 contracts/month", "Basic risk analysis", "PDF export", "Email support"], cta: "Get started", href: "/auth/signup", highlight: false },
  { name: "Pro", price: "$49", period: "per month", desc: "For growing teams that need advanced AI capabilities", features: ["Unlimited contracts", "Advanced risk analysis", "RAG-powered search", "Custom clause library", "Priority support", "API access"], cta: "Start free trial", href: "/auth/signup?plan=pro", highlight: true },
  { name: "Enterprise", price: "Custom", period: "contact us", desc: "For large organizations with compliance requirements", features: ["Everything in Pro", "Custom AI fine-tuning", "SSO & SAML", "Audit logs", "SLA guarantee", "Dedicated account manager"], cta: "Contact sales", href: "mailto:sales@clauseflow.ai", highlight: false },
];

function Pricing() {
  return (
    <section id="pricing" style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <h2 style={{ fontSize: "clamp(32px, 5vw, 48px)", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", letterSpacing: "-0.02em", marginBottom: "12px" }}>
            Invest in protection,{" "}
            <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>not legal bills.</span>
          </h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" }}>
          {plans.map((p) => (
            <div key={p.name} style={{ padding: "32px", borderRadius: "20px", display: "flex", flexDirection: "column", background: p.highlight ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.02)", border: p.highlight ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.07)", boxShadow: p.highlight ? "0 0 50px rgba(99,102,241,0.12)" : "none" }}>
              {p.highlight && <div style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "4px 12px", borderRadius: "100px", background: "rgba(99,102,241,0.2)", color: "#a5b4fc", fontSize: "11px", fontWeight: "600", marginBottom: "16px", alignSelf: "flex-start" }}>★ Most popular</div>}
              <div style={{ marginBottom: "20px" }}>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}>{p.name}</div>
                <div style={{ fontSize: "48px", fontWeight: "900", fontFamily: "Syne, sans-serif", color: "white", lineHeight: "1" }}>{p.price}</div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginTop: "4px" }}>{p.period}</div>
              </div>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.45)", marginBottom: "24px" }}>{p.desc}</p>
              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", flex: 1 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "rgba(255,255,255,0.65)", marginBottom: "10px" }}>
                    <Check style={{ width: "14px", height: "14px", color: "#34d399", flexShrink: 0 }} />{f}
                  </li>
                ))}
              </ul>
              <Link href={p.href} className={p.highlight ? "btn-primary" : "btn-ghost"} style={{ justifyContent: "center", fontSize: "14px" }}>
                {p.cta} <ChevronRight style={{ width: "14px", height: "14px" }} />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTABanner() {
  return (
    <section style={{ padding: "80px 24px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ borderRadius: "28px", padding: "64px 48px", textAlign: "center", position: "relative", overflow: "hidden", background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))", border: "1px solid rgba(99,102,241,0.3)", boxShadow: "0 40px 80px rgba(0,0,0,0.4), 0 0 60px rgba(99,102,241,0.08)" }}>
          <h2 style={{ fontSize: "clamp(36px, 5vw, 56px)", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", letterSpacing: "-0.03em", marginBottom: "16px" }}>
            Ready to draft your<br />
            <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>first AI contract?</span>
          </h2>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.45)", maxWidth: "480px", margin: "0 auto 32px" }}>Join 2,400+ legal teams. Start free, no credit card required.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
            <Link href="/auth/signup" className="btn-primary" style={{ fontSize: "15px", padding: "14px 32px" }}>
              <Sparkles style={{ width: "16px", height: "16px" }} /> Start for free
            </Link>
            <Link href="/auth/login" className="btn-ghost" style={{ fontSize: "15px", padding: "14px 32px" }}>Sign in</Link>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px", marginTop: "24px", fontSize: "12px", color: "rgba(255,255,255,0.25)" }}>
            <span>🔒 SOC2 Compliant</span><span>🌐 GDPR Ready</span><span>🛡 256-bit Encryption</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "48px 24px" }}>
      <div style={{ maxWidth: "1280px", margin: "0 auto", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles style={{ width: "16px", height: "16px", color: "white" }} />
          </div>
          <span style={{ fontWeight: "700", color: "white", fontFamily: "Syne, sans-serif" }}>ClauseFlow AI</span>
        </div>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.2)" }}>© 2025 ClauseFlow AI. Not a law firm. AI does not constitute legal advice.</p>
        <div style={{ display: "flex", gap: "20px" }}>
          {["Privacy", "Terms", "Contact"].map((l) => (
            <a key={l} href="#" style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)", textDecoration: "none" }}>{l}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <BackgroundOrbs />
      <div style={{ position: "relative", zIndex: 10 }}>
        <Navbar />
        <Hero />
        <Features />
        <RiskPreview />
        <Testimonials />
        <Pricing />
        <CTABanner />
        <Footer />
      </div>
    </div>
  );
}
