"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText, Sparkles, ChevronRight, Copy, Download, Save,
  AlertTriangle, CheckCircle2, ArrowLeft, Loader2, User, Building,
  Calendar, Globe, Plus, X
} from "lucide-react";

const CONTRACT_TYPES = [
  { value: "nda", label: "Non-Disclosure Agreement", desc: "Confidentiality protection" },
  { value: "employment", label: "Employment Agreement", desc: "Hiring & job terms" },
  { value: "service", label: "Service Agreement", desc: "Professional services" },
  { value: "partnership", label: "Partnership Agreement", desc: "Business partnership" },
  { value: "lease", label: "Lease Agreement", desc: "Property rental" },
  { value: "freelance", label: "Freelance Contract", desc: "Independent contractor" },
  { value: "saas", label: "SaaS Agreement", desc: "Software subscription" },
  { value: "consulting", label: "Consulting Agreement", desc: "Advisory services" },
  { value: "licensing", label: "Licensing Agreement", desc: "IP or software license" },
  { value: "custom", label: "Custom Contract", desc: "Any other agreement" },
];

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "10px",
  padding: "11px 14px",
  fontSize: "14px",
  color: "white",
  outline: "none",
  transition: "all 0.2s",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "12px",
  fontWeight: "600",
  color: "rgba(255,255,255,0.5)",
  marginBottom: "6px",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

function onFocus(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
  e.target.style.borderColor = "rgba(99,102,241,0.5)";
  e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.1)";
}
function onBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
  e.target.style.borderColor = "rgba(255,255,255,0.08)";
  e.target.style.boxShadow = "none";
}

function RiskBadge({ level }: { level: string }) {
  const map: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
    high: { color: "#f87171", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.25)", icon: <AlertTriangle style={{ width: "12px", height: "12px" }} /> },
    medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.25)", icon: <AlertTriangle style={{ width: "12px", height: "12px" }} /> },
    low: { color: "#34d399", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.25)", icon: <CheckCircle2 style={{ width: "12px", height: "12px" }} /> },
    safe: { color: "#34d399", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.25)", icon: <CheckCircle2 style={{ width: "12px", height: "12px" }} /> },
  };
  const c = map[level] || map.safe;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", padding: "3px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: "600", background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
      {c.icon}{level.toUpperCase()}
    </span>
  );
}

export default function NewContractPage() {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "generating" | "result">("form");
  const [additionalClause, setAdditionalClause] = useState("");
  const [generatedContract, setGeneratedContract] = useState<{
    _id: string; content: string; generatedClauses: { id: string; title: string; content: string; riskLevel: string; riskExplanation?: string; saferAlternative?: string }[];
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"contract" | "clauses">("contract");

  const [form, setForm] = useState({
    title: "",
    type: "nda",
    firstParty: "",
    secondParty: "",
    description: "",
    jurisdiction: "State of Delaware, United States",
    effectiveDate: new Date().toISOString().split("T")[0],
    duration: "",
    additionalClauses: [] as string[],
  });

  const addClause = () => {
    if (additionalClause.trim()) {
      setForm(f => ({ ...f, additionalClauses: [...f.additionalClauses, additionalClause.trim()] }));
      setAdditionalClause("");
    }
  };

  const removeClause = (i: number) => {
    setForm(f => ({ ...f, additionalClauses: f.additionalClauses.filter((_, idx) => idx !== i) }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep("generating");
    setError("");
    try {
      const token = localStorage.getItem("cf_token");
      const res = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          title: form.title,
          type: form.type,
          parties: { firstParty: form.firstParty, secondParty: form.secondParty },
          description: form.description,
          jurisdiction: form.jurisdiction,
          effectiveDate: form.effectiveDate,
          duration: form.duration,
          additionalClauses: form.additionalClauses,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Generation failed");
      if (!data.data?.content || !data.data?._id) throw new Error("The generated contract response was incomplete");
      setGeneratedContract(data.data);
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate contract");
      setStep("form");
    }
  };

  const handleCopy = () => {
    if (generatedContract) {
      navigator.clipboard.writeText(generatedContract.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExportPDF = async () => {
    if (!generatedContract) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(generatedContract.content, 180);
    let y = 20;
    for (const line of lines) {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(line, 15, y);
      y += 5;
    }
    doc.save(`${form.title || "contract"}.pdf`);
  };

  // ── Generating state ──────────────────────────────────────────────────────
  if (step === "generating") {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "24px" }}>
        <div style={{ position: "relative" }}>
          <div style={{ width: "80px", height: "80px", borderRadius: "20px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Sparkles style={{ width: "36px", height: "36px", color: "white" }} />
          </div>
          <div style={{ position: "absolute", inset: "-8px", borderRadius: "28px", border: "2px solid rgba(99,102,241,0.3)", animation: "ping 2s ease-out infinite" }} />
        </div>
        <div style={{ textAlign: "center" }}>
          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "8px" }}>AI is drafting your contract</h2>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)" }}>Analyzing legal precedents, generating clauses, and reviewing risks…</p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "360px" }}>
          {["Retrieving legal templates from knowledge base…", "Generating contract structure and clauses…", "Reviewing for risks and ambiguity…", "Formatting final document…"].map((msg, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "12px 16px", borderRadius: "10px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <Loader2 style={{ width: "14px", height: "14px", color: "#6366f1", animation: "spin 1s linear infinite" }} />
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>{msg}</span>
            </div>
          ))}
        </div>
        <style>{`@keyframes ping { 0% { transform: scale(1); opacity: 0.8; } 100% { transform: scale(1.4); opacity: 0; } } @keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── Result state ──────────────────────────────────────────────────────────
  if (step === "result" && generatedContract) {
    const clauses = generatedContract.generatedClauses || [];
    const highRisk = clauses.filter(c => c.riskLevel === "high").length;
    const medRisk = clauses.filter(c => c.riskLevel === "medium").length;

    return (
      <div style={{ maxWidth: "1000px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button onClick={() => setStep("form")} style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "7px 12px", cursor: "pointer", color: "rgba(255,255,255,0.5)", fontSize: "13px" }}>
              <ArrowLeft style={{ width: "14px", height: "14px" }} /> New Contract
            </button>
            <h2 style={{ fontSize: "18px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white" }}>{form.title}</h2>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button onClick={handleCopy} style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", color: "rgba(255,255,255,0.7)", fontSize: "13px", transition: "all 0.2s" }}>
              <Copy style={{ width: "14px", height: "14px" }} />{copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={handleExportPDF} style={{ display: "flex", alignItems: "center", gap: "6px", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", color: "#a5b4fc", fontSize: "13px" }}>
              <Download style={{ width: "14px", height: "14px" }} /> Export PDF
            </button>
            <button onClick={() => router.push(`/dashboard/contracts/${generatedContract._id}`)} style={{ display: "flex", alignItems: "center", gap: "6px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", border: "none", borderRadius: "8px", padding: "8px 14px", cursor: "pointer", color: "white", fontSize: "13px" }}>
              <Save style={{ width: "14px", height: "14px" }} /> View Saved
            </button>
          </div>
        </div>

        {/* Risk summary banner */}
        {(highRisk > 0 || medRisk > 0) && (
          <div style={{ padding: "14px 20px", borderRadius: "12px", background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
            <AlertTriangle style={{ width: "18px", height: "18px", color: "#f87171", flexShrink: 0 }} />
            <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
              AI detected <strong style={{ color: "#f87171" }}>{highRisk} high-risk</strong> and <strong style={{ color: "#fbbf24" }}>{medRisk} medium-risk</strong> clauses. Review the Clause Analysis tab for details.
            </span>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "16px", background: "rgba(255,255,255,0.03)", padding: "4px", borderRadius: "10px", width: "fit-content" }}>
          {(["contract", "clauses"] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "7px 18px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "500", transition: "all 0.15s", background: activeTab === tab ? "rgba(99,102,241,0.2)" : "transparent", color: activeTab === tab ? "#a5b4fc" : "rgba(255,255,255,0.4)" }}>
              {tab === "contract" ? "Contract" : `Clause Analysis ${clauses.length > 0 ? `(${clauses.length})` : ""}`}
            </button>
          ))}
        </div>

        {/* Contract text */}
        {activeTab === "contract" && (
          <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
            <div style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", padding: "14px 20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <FileText style={{ width: "15px", height: "15px", color: "#818cf8" }} />
              <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>{form.type.toUpperCase()} · Generated by ClauseFlow AI</span>
            </div>
            <pre style={{ padding: "28px", fontSize: "13px", color: "rgba(255,255,255,0.75)", lineHeight: "1.8", whiteSpace: "pre-wrap", fontFamily: "Georgia, serif", maxHeight: "60vh", overflowY: "auto" }}>
              {generatedContract.content}
            </pre>
          </div>
        )}

        {/* Clause analysis */}
        {activeTab === "clauses" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {clauses.length === 0 ? (
              <div style={{ padding: "48px", textAlign: "center", color: "rgba(255,255,255,0.3)", fontSize: "14px" }}>
                No clause data available. Try re-generating the contract.
              </div>
            ) : clauses.map(clause => (
              <div key={clause.id} style={{ borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
                <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                  <h4 style={{ fontSize: "14px", fontWeight: "600", color: "white", fontFamily: "Syne, sans-serif" }}>{clause.title}</h4>
                  <RiskBadge level={clause.riskLevel} />
                </div>
                <div style={{ padding: "16px 20px" }}>
                  <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", fontFamily: "Georgia, serif", lineHeight: "1.7", marginBottom: clause.riskExplanation ? "12px" : "0" }}>
                    {clause.content}
                  </p>
                  {clause.riskExplanation && (
                    <div style={{ padding: "12px 16px", borderRadius: "8px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)", marginBottom: clause.saferAlternative ? "10px" : "0" }}>
                      <div style={{ fontSize: "11px", fontWeight: "600", color: "#fbbf24", marginBottom: "4px" }}>⚠ Risk Explanation</div>
                      <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)" }}>{clause.riskExplanation}</p>
                    </div>
                  )}
                  {clause.saferAlternative && (
                    <div style={{ padding: "12px 16px", borderRadius: "8px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}>
                      <div style={{ fontSize: "11px", fontWeight: "600", color: "#34d399", marginBottom: "4px" }}>✦ Safer Alternative</div>
                      <p style={{ fontSize: "12px", fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.6)", lineHeight: "1.6" }}>{clause.saferAlternative}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Form state ────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: "760px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "6px" }}>Generate AI Contract</h2>
        <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.4)" }}>Describe your agreement and our AI will generate a complete, legally structured contract.</p>
      </div>

      {error && (
        <div style={{ padding: "12px 16px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "14px", marginBottom: "20px" }}>{error}</div>
      )}

      <form onSubmit={handleGenerate} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {/* Contract type */}
        <div>
          <label style={labelStyle}>Contract Type</label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "8px" }}>
            {CONTRACT_TYPES.map(t => (
              <button type="button" key={t.value} onClick={() => setForm(f => ({ ...f, type: t.value }))} style={{ padding: "12px 14px", borderRadius: "10px", border: form.type === t.value ? "1px solid rgba(99,102,241,0.5)" : "1px solid rgba(255,255,255,0.07)", background: form.type === t.value ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.02)", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
                <div style={{ fontSize: "13px", fontWeight: "600", color: form.type === t.value ? "#a5b4fc" : "rgba(255,255,255,0.7)", marginBottom: "2px" }}>{t.label}</div>
                <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label style={labelStyle}>Contract Title</label>
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. NDA — Acme Corp × DesignStudio" required style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
        </div>

        {/* Parties */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div>
            <label style={labelStyle}><User style={{ display: "inline", width: "11px", height: "11px", marginRight: "4px" }} />First Party</label>
            <input value={form.firstParty} onChange={e => setForm(f => ({ ...f, firstParty: e.target.value }))} placeholder="Full name or company" required style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>
          <div>
            <label style={labelStyle}><Building style={{ display: "inline", width: "11px", height: "11px", marginRight: "4px" }} />Second Party</label>
            <input value={form.secondParty} onChange={e => setForm(f => ({ ...f, secondParty: e.target.value }))} placeholder="Full name or company" required style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Agreement Description</label>
          <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe what this contract covers. Include key terms, obligations, payment details, scope of work, or any specific clauses you need..." required rows={5} style={{ ...inputStyle, resize: "vertical", fontFamily: "inherit" }} onFocus={onFocus} onBlur={onBlur} />
        </div>

        {/* Additional fields */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px" }}>
          <div>
            <label style={labelStyle}><Calendar style={{ display: "inline", width: "11px", height: "11px", marginRight: "4px" }} />Effective Date</label>
            <input type="date" value={form.effectiveDate} onChange={e => setForm(f => ({ ...f, effectiveDate: e.target.value }))} style={{ ...inputStyle, colorScheme: "dark" }} onFocus={onFocus} onBlur={onBlur} />
          </div>
          <div>
            <label style={labelStyle}>Duration</label>
            <input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="e.g. 12 months" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>
          <div>
            <label style={labelStyle}><Globe style={{ display: "inline", width: "11px", height: "11px", marginRight: "4px" }} />Jurisdiction</label>
            <input value={form.jurisdiction} onChange={e => setForm(f => ({ ...f, jurisdiction: e.target.value }))} placeholder="State / Country" style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>
        </div>

        {/* Additional clauses */}
        <div>
          <label style={labelStyle}>Additional Clauses <span style={{ color: "rgba(255,255,255,0.2)", textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
          {form.additionalClauses.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", padding: "8px 12px", borderRadius: "8px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <span style={{ flex: 1, fontSize: "13px", color: "rgba(255,255,255,0.6)" }}>{c}</span>
              <button type="button" onClick={() => removeClause(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)", display: "flex" }}><X style={{ width: "14px", height: "14px" }} /></button>
            </div>
          ))}
          <div style={{ display: "flex", gap: "8px" }}>
            <input value={additionalClause} onChange={e => setAdditionalClause(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addClause())} placeholder="Add specific clause requirement…" style={{ ...inputStyle, flex: 1 }} onFocus={onFocus} onBlur={onBlur} />
            <button type="button" onClick={addClause} style={{ padding: "11px 14px", borderRadius: "10px", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", cursor: "pointer", color: "#a5b4fc", display: "flex", alignItems: "center", gap: "4px", fontSize: "13px" }}>
              <Plus style={{ width: "14px", height: "14px" }} />Add
            </button>
          </div>
        </div>

        <button type="submit" className="btn-primary" style={{ justifyContent: "center", padding: "14px", fontSize: "15px" }}>
          <Sparkles style={{ width: "18px", height: "18px" }} />
          Generate Contract with AI
          <ChevronRight style={{ width: "16px", height: "16px" }} />
        </button>
      </form>
    </div>
  );
}
