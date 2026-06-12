"use client";

import { useState } from "react";
import {
  Shield, AlertTriangle, CheckCircle2, XCircle, Sparkles,
  ChevronDown, ChevronUp, Loader2, FileText, BarChart3, ArrowRight
} from "lucide-react";

interface RiskItem {
  id: string; clauseTitle: string; originalClause: string;
  riskLevel: "high" | "medium" | "low" | "safe"; riskType: string;
  explanation: string; recommendation: string; saferAlternative: string;
}

interface RiskResult {
  overallRisk: string; riskScore: number; summary: string;
  risks: RiskItem[]; recommendations: string[];
}

const DEMO_RESULT: RiskResult = {
  overallRisk: "medium", riskScore: 54, summary: "This contract contains several clauses requiring attention. Key concerns include an overly broad indemnification clause, an undefined termination notice period, and unlimited liability exposure. Overall risk is moderate — review the highlighted items before signing.",
  risks: [
    { id: "r1", clauseTitle: "Indemnification Clause", originalClause: "Party B shall indemnify and hold harmless Party A from any and all claims, damages, losses, and expenses of any kind arising out of or related to this Agreement.", riskLevel: "high", riskType: "Unlimited Liability", explanation: "The phrase 'any and all claims...of any kind' creates unlimited indemnification obligations with no cap, no carve-outs for gross negligence, and no mutual indemnification. This exposes Party B to potentially catastrophic liability.", recommendation: "Add a liability cap (e.g. total fees paid in the prior 12 months), exclude gross negligence/willful misconduct, and make indemnification mutual.", saferAlternative: "Each party shall indemnify the other from third-party claims arising from its own gross negligence or willful misconduct, subject to a liability cap equal to the total fees paid in the twelve (12) months preceding the claim." },
    { id: "r2", clauseTitle: "Termination Notice", originalClause: "Either party may terminate this agreement with reasonable written notice.", riskLevel: "medium", riskType: "Vague Language", explanation: "'Reasonable notice' is legally undefined and will be interpreted differently by each party. In a dispute, courts determine 'reasonable' based on context, which creates uncertainty.", recommendation: "Specify an exact notice period (e.g. 30, 60, or 90 days) and the method of delivery.", saferAlternative: "Either party may terminate this Agreement by providing thirty (30) days prior written notice to the other party via certified mail or email to the address specified in this Agreement." },
    { id: "r3", clauseTitle: "Intellectual Property Assignment", originalClause: "All work product created under this Agreement shall become the exclusive property of Party A.", riskLevel: "medium", riskType: "Overbroad Assignment", explanation: "This clause assigns ALL work product including pre-existing IP, tools, and methodologies to Party A, which is overly broad and common in contractor disputes.", recommendation: "Limit assignment to work product specifically created for Party A under this Agreement. Carve out pre-existing IP and general-purpose tools.", saferAlternative: "All work product created specifically and exclusively for Party A under this Agreement shall become the property of Party A upon full payment. Party B retains all rights to pre-existing IP, tools, methodologies, and general-purpose software." },
    { id: "r4", clauseTitle: "Governing Law", originalClause: "This Agreement shall be governed by the laws of the State of Delaware, United States of America.", riskLevel: "safe", riskType: "Standard Clause", explanation: "This is a standard governing law clause that clearly specifies jurisdiction. Delaware is a common and well-accepted choice for commercial contracts.", recommendation: "No changes required.", saferAlternative: "" },
  ],
  recommendations: ["Add a mutual liability cap equal to 12 months of total fees paid.", "Define all notice periods with exact day counts.", "Carve out pre-existing IP from assignment clauses.", "Include a dispute resolution/arbitration clause to avoid costly litigation.", "Add a force majeure clause to cover unforeseeable events."],
};

function RiskMeter({ score }: { score: number }) {
  const color = score >= 70 ? "#ef4444" : score >= 40 ? "#f59e0b" : "#10b981";
  const label = score >= 70 ? "High Risk" : score >= 40 ? "Moderate Risk" : "Low Risk";
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
      <div style={{ position: "relative", width: "140px", height: "140px" }}>
        <svg width="140" height="140" style={{ transform: "rotate(-90deg)" }}>
          <circle cx="70" cy="70" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
          <circle cx="70" cy="70" r="54" fill="none" stroke={color} strokeWidth="10"
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: "32px", fontWeight: "900", fontFamily: "Syne, sans-serif", color, lineHeight: 1 }}>{score}</div>
          <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>/ 100</div>
        </div>
      </div>
      <div style={{ fontSize: "14px", fontWeight: "700", color, fontFamily: "Syne, sans-serif" }}>{label}</div>
    </div>
  );
}

function RiskCard({ risk }: { risk: RiskItem }) {
  const [expanded, setExpanded] = useState(false);
  const map: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
    high: { color: "#f87171", bg: "rgba(239,68,68,0.06)", border: "rgba(239,68,68,0.2)", icon: <XCircle style={{ width: "15px", height: "15px" }} /> },
    medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.2)", icon: <AlertTriangle style={{ width: "15px", height: "15px" }} /> },
    low: { color: "#34d399", bg: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.2)", icon: <CheckCircle2 style={{ width: "15px", height: "15px" }} /> },
    safe: { color: "#34d399", bg: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.2)", icon: <CheckCircle2 style={{ width: "15px", height: "15px" }} /> },
  };
  const c = map[risk.riskLevel] || map.safe;
  return (
    <div style={{ borderRadius: "14px", background: c.bg, border: `1px solid ${c.border}`, overflow: "hidden", transition: "all 0.2s" }}>
      <button onClick={() => setExpanded(!expanded)} style={{ width: "100%", display: "flex", alignItems: "center", gap: "14px", padding: "16px 20px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
        <span style={{ color: c.color, flexShrink: 0 }}>{c.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "14px", fontWeight: "700", color: "white", fontFamily: "Syne, sans-serif" }}>{risk.clauseTitle}</span>
            <span style={{ padding: "2px 8px", borderRadius: "5px", fontSize: "10px", fontWeight: "700", background: c.bg, color: c.color, border: `1px solid ${c.border}`, textTransform: "uppercase" }}>{risk.riskLevel}</span>
            <span style={{ padding: "2px 8px", borderRadius: "5px", fontSize: "10px", color: "rgba(255,255,255,0.35)", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>{risk.riskType}</span>
          </div>
          <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginTop: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{risk.originalClause.substring(0, 90)}…</p>
        </div>
        <span style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0 }}>
          {expanded ? <ChevronUp style={{ width: "16px", height: "16px" }} /> : <ChevronDown style={{ width: "16px", height: "16px" }} />}
        </span>
      </button>
      {expanded && (
        <div style={{ padding: "0 20px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ fontSize: "10px", fontWeight: "700", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Original Clause</div>
            <p style={{ fontSize: "13px", fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.65)", lineHeight: "1.7" }}>{risk.originalClause}</p>
          </div>
          <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)" }}>
            <div style={{ fontSize: "10px", fontWeight: "700", color: "#f87171", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Risk Explanation</div>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", lineHeight: "1.6" }}>{risk.explanation}</p>
          </div>
          {risk.saferAlternative && (
            <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.2)" }}>
              <div style={{ fontSize: "10px", fontWeight: "700", color: "#34d399", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px", display: "flex", alignItems: "center", gap: "5px" }}>
                <Sparkles style={{ width: "10px", height: "10px" }} /> Safer Alternative
              </div>
              <p style={{ fontSize: "13px", fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.7)", lineHeight: "1.7" }}>{risk.saferAlternative}</p>
            </div>
          )}
          <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)" }}>
            <div style={{ fontSize: "10px", fontWeight: "700", color: "#818cf8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Recommendation</div>
            <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", lineHeight: "1.6" }}>{risk.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AnalysisPage() {
  const [mode, setMode] = useState<"input" | "analyzing" | "result">("input");
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState<RiskResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setMode("analyzing");
    setError("");
    try {
      const token = localStorage.getItem("cf_token");
      const res = await fetch("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: inputText }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Analysis failed");
      setResult(data.data);
      setMode("result");
    } catch (analysisError) {
      setError(analysisError instanceof Error ? analysisError.message : "Failed to analyze contract");
      setMode("input");
    }
  };

  const handleDemo = () => {
    setInputText(`CONFIDENTIALITY AND NON-DISCLOSURE AGREEMENT

This Agreement is entered into as of January 15, 2025, between TechCorp Inc. ("Disclosing Party") and VentureAI Ltd. ("Receiving Party").

1. CONFIDENTIAL INFORMATION. The Receiving Party agrees to keep all confidential information strictly secret.

2. INDEMNIFICATION. Party B shall indemnify and hold harmless Party A from any and all claims, damages, losses, and expenses of any kind arising out of or related to this Agreement.

3. TERMINATION. Either party may terminate this agreement with reasonable written notice.

4. INTELLECTUAL PROPERTY. All work product created under this Agreement shall become the exclusive property of Party A.

5. GOVERNING LAW. This Agreement shall be governed by the laws of the State of Delaware, United States of America.`);
  };

  if (mode === "analyzing") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "20px" }}>
        <div style={{ width: "72px", height: "72px", borderRadius: "18px", background: "linear-gradient(135deg, #ef4444, #f97316)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Shield style={{ width: "32px", height: "32px", color: "white" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ fontSize: "22px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "6px" }}>Analyzing contract risks…</h2>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)" }}>AI is scanning every clause for risks, ambiguity, and unfair terms.</p>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {[0, 1, 2].map(i => <div key={i} style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#6366f1", animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />)}
        </div>
        <style>{`@keyframes bounce { 0%,80%,100% { transform: scale(0.8); opacity: 0.5; } 40% { transform: scale(1.2); opacity: 1; } }`}</style>
      </div>
    );
  }

  if (mode === "result" && result) {
    const high = result.risks.filter(r => r.riskLevel === "high").length;
    const medium = result.risks.filter(r => r.riskLevel === "medium").length;
    const safe = result.risks.filter(r => r.riskLevel === "safe" || r.riskLevel === "low").length;
    return (
      <div style={{ maxWidth: "900px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white" }}>Risk Analysis Report</h2>
          <button onClick={() => { setMode("input"); setResult(null); }} style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "7px 14px", cursor: "pointer", color: "rgba(255,255,255,0.6)", fontSize: "13px" }}>
            Analyze another contract
          </button>
        </div>

        {/* Summary card */}
        <div style={{ borderRadius: "18px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", padding: "28px", marginBottom: "20px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "32px", alignItems: "center" }}>
            <RiskMeter score={result.riskScore} />
            <div>
              <h3 style={{ fontSize: "17px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "8px" }}>Executive Summary</h3>
              <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", lineHeight: "1.7", marginBottom: "16px" }}>{result.summary}</p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {[{ label: "High Risk", count: high, color: "#f87171", bg: "rgba(239,68,68,0.1)" }, { label: "Medium Risk", count: medium, color: "#fbbf24", bg: "rgba(245,158,11,0.1)" }, { label: "Safe", count: safe, color: "#34d399", bg: "rgba(16,185,129,0.1)" }].map(s => (
                  <div key={s.label} style={{ padding: "8px 16px", borderRadius: "10px", background: s.bg, textAlign: "center" }}>
                    <div style={{ fontSize: "22px", fontWeight: "900", fontFamily: "Syne, sans-serif", color: s.color }}>{s.count}</div>
                    <div style={{ fontSize: "11px", color: s.color, opacity: 0.8 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div style={{ borderRadius: "14px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.2)", padding: "20px", marginBottom: "20px" }}>
          <h4 style={{ fontSize: "14px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "#a5b4fc", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
            <Sparkles style={{ width: "14px", height: "14px" }} /> AI Recommendations
          </h4>
          <ul style={{ display: "flex", flexDirection: "column", gap: "8px", padding: 0, margin: 0, listStyle: "none" }}>
            {result.recommendations.map((r, i) => (
              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "13px", color: "rgba(255,255,255,0.65)" }}>
                <ArrowRight style={{ width: "13px", height: "13px", color: "#818cf8", marginTop: "2px", flexShrink: 0 }} />{r}
              </li>
            ))}
          </ul>
        </div>

        {/* Risk items */}
        <h4 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "12px" }}>Clause-by-Clause Analysis</h4>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {result.risks.map(r => <RiskCard key={r.id} risk={r} />)}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "760px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "6px" }}>Clause Risk Analysis</h2>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)" }}>Paste any contract text and AI will detect risky clauses, vague language, and unfair terms — with safer alternatives.</p>
      </div>
      {error && <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "14px", marginBottom: "16px" }}>{error}</div>}
      <form onSubmit={handleAnalyze} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <label style={{ fontSize: "12px", fontWeight: "600", color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Contract Text</label>
            <button type="button" onClick={handleDemo} style={{ fontSize: "12px", color: "#818cf8", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>Load demo contract</button>
          </div>
          <textarea value={inputText} onChange={e => setInputText(e.target.value)} placeholder="Paste your contract text here… Include all clauses you want analyzed." rows={16} required style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px", padding: "16px", fontSize: "13px", fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.75)", outline: "none", resize: "vertical", lineHeight: "1.8", transition: "all 0.2s" }}
            onFocus={e => { e.target.style.borderColor = "rgba(99,102,241,0.4)"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.08)"; }}
            onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; e.target.style.boxShadow = "none"; }}
          />
          {inputText && <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginTop: "4px" }}>{inputText.split(/\s+/).length} words</div>}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
          {[{ icon: XCircle, label: "Risky Clauses", desc: "Unfair or dangerous terms", color: "#f87171" }, { icon: AlertTriangle, label: "Vague Language", desc: "Undefined or ambiguous text", color: "#fbbf24" }, { icon: Sparkles, label: "Safer Alternatives", desc: "AI-suggested improvements", color: "#34d399" }].map(f => {
            const Icon = f.icon;
            return (
              <div key={f.label} style={{ padding: "14px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
                <Icon style={{ width: "18px", height: "18px", color: f.color, marginBottom: "6px" }} />
                <div style={{ fontSize: "12px", fontWeight: "700", color: "white", marginBottom: "2px" }}>{f.label}</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{f.desc}</div>
              </div>
            );
          })}
        </div>
        <button type="submit" className="btn-primary" style={{ justifyContent: "center", padding: "14px", fontSize: "15px" }}>
          <Shield style={{ width: "18px", height: "18px" }} />
          Analyze Contract Risks
          <ArrowRight style={{ width: "16px", height: "16px" }} />
        </button>
      </form>
    </div>
  );
}
