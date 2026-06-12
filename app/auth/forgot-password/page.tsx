"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, Check, ArrowRight } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500)); // Simulate API call
    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return (
      <div style={{ textAlign: "center" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Check style={{ width: "28px", height: "28px", color: "#34d399" }} />
        </div>
        <h1 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "8px" }}>Check your email</h1>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)", marginBottom: "28px", lineHeight: "1.6" }}>
          We sent a password reset link to <strong style={{ color: "rgba(255,255,255,0.8)" }}>{email}</strong>. Check your inbox and spam folder.
        </p>
        <Link href="/auth/login" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "14px", color: "#818cf8", textDecoration: "none" }}>
          <ArrowLeft style={{ width: "14px", height: "14px" }} /> Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ fontSize: "26px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "6px" }}>Reset your password</h1>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)" }}>Enter your email and we'll send you a reset link</p>
      </div>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ position: "relative" }}>
          <Mail style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", width: "16px", height: "16px", color: "rgba(255,255,255,0.3)" }} />
          <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required
            style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "12px 16px 12px 44px", fontSize: "14px", color: "white", outline: "none", transition: "all 0.2s" }}
            onFocus={e => { e.target.style.borderColor = "rgba(99,102,241,0.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.1)"; }}
            onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary" style={{ justifyContent: "center", opacity: loading ? 0.7 : 1, cursor: loading ? "not-allowed" : "pointer" }}>
          {loading ? <><div style={{ width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />Sending...</> : <>Send reset link <ArrowRight style={{ width: "16px", height: "16px" }} /></>}
        </button>
      </form>
      <div style={{ textAlign: "center", marginTop: "24px" }}>
        <Link href="/auth/login" style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "rgba(255,255,255,0.4)", textDecoration: "none" }}>
          <ArrowLeft style={{ width: "13px", height: "13px" }} /> Back to sign in
        </Link>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
