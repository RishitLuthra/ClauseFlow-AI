"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Trash2,
} from "lucide-react";
import { contractTypeColors, formatRelativeTime, getContractRiskAnalysis } from "@/lib/contracts";
import type { Contract } from "@/types";

type ContractResponse = Contract;

function RiskBadge({ level, score }: { level: string; score?: number }) {
  const styles: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
    high: {
      color: "#f87171",
      bg: "rgba(239,68,68,0.1)",
      border: "rgba(239,68,68,0.2)",
      icon: <AlertTriangle style={{ width: "12px", height: "12px" }} />,
    },
    medium: {
      color: "#fbbf24",
      bg: "rgba(245,158,11,0.1)",
      border: "rgba(245,158,11,0.2)",
      icon: <AlertTriangle style={{ width: "12px", height: "12px" }} />,
    },
    low: {
      color: "#34d399",
      bg: "rgba(16,185,129,0.1)",
      border: "rgba(16,185,129,0.2)",
      icon: <CheckCircle2 style={{ width: "12px", height: "12px" }} />,
    },
    safe: {
      color: "#34d399",
      bg: "rgba(16,185,129,0.1)",
      border: "rgba(16,185,129,0.2)",
      icon: <CheckCircle2 style={{ width: "12px", height: "12px" }} />,
    },
  };

  const style = styles[level] || styles.safe;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "4px 8px",
        borderRadius: "6px",
        fontSize: "11px",
        fontWeight: "600",
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
      }}
    >
      {style.icon}
      {level.toUpperCase()}
      {score !== undefined ? ` · ${score}` : ""}
    </span>
  );
}

export default function ContractDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const contractId = params?.id;

  const [contract, setContract] = useState<ContractResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!contractId) return;

    const fetchContract = async () => {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("cf_token");
        const res = await fetch(`/api/contracts/${contractId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load contract");
        }

        setContract(data.data);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Failed to load contract");
      } finally {
        setLoading(false);
      }
    };

    void fetchContract();
  }, [contractId]);

  const riskAnalysis = useMemo(() => {
    if (!contract) return undefined;
    return getContractRiskAnalysis(contract);
  }, [contract]);

  const handleCopy = async () => {
    if (!contract) return;

    await navigator.clipboard.writeText(contract.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = async () => {
    if (!contract) return;

    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const lines = doc.splitTextToSize(contract.content, 180);
    let y = 20;

    for (const line of lines) {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, 15, y);
      y += 5;
    }

    doc.save(`${contract.title || "contract"}.pdf`);
  };

  const handleDelete = async () => {
    if (!contract) return;

    const confirmed = window.confirm(`Delete "${contract.title}"?`);
    if (!confirmed) return;

    setDeleting(true);

    try {
      const token = localStorage.getItem("cf_token");
      const res = await fetch(`/api/contracts/${contract._id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete contract");
      }

      router.push("/dashboard/contracts");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete contract");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "rgba(255,255,255,0.5)" }}>
          <Loader2 style={{ width: "18px", height: "18px", animation: "spin 1s linear infinite" }} />
          Loading contract...
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div style={{ maxWidth: "780px" }}>
        <Link
          href="/dashboard/contracts"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "18px",
            textDecoration: "none",
            color: "rgba(255,255,255,0.55)",
            fontSize: "13px",
          }}
        >
          <ArrowLeft style={{ width: "14px", height: "14px" }} />
          Back to contracts
        </Link>

        <div
          style={{
            padding: "28px",
            borderRadius: "16px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <h2 style={{ fontSize: "22px", fontWeight: "800", color: "white", marginBottom: "8px" }}>
            Contract not available
          </h2>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)" }}>
            {error || "This contract could not be loaded."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "1060px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          marginBottom: "22px",
        }}
      >
        <div>
          <Link
            href="/dashboard/contracts"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              marginBottom: "10px",
              textDecoration: "none",
              color: "rgba(255,255,255,0.5)",
              fontSize: "13px",
            }}
          >
            <ArrowLeft style={{ width: "14px", height: "14px" }} />
            Back to contracts
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "800", color: "white", margin: 0 }}>{contract.title}</h2>
            <span
              style={{
                fontSize: "10px",
                textTransform: "uppercase",
                padding: "3px 8px",
                borderRadius: "999px",
                background: `${contractTypeColors[contract.type] || "#6366f1"}18`,
                color: contractTypeColors[contract.type] || "#6366f1",
              }}
            >
              {contract.type}
            </span>
            <span
              style={{
                fontSize: "10px",
                padding: "3px 8px",
                borderRadius: "999px",
                background: contract.status === "final" ? "rgba(16,185,129,0.1)" : "rgba(99,102,241,0.12)",
                color: contract.status === "final" ? "#34d399" : "#a5b4fc",
                textTransform: "capitalize",
              }}
            >
              {contract.status}
            </span>
            {riskAnalysis && <RiskBadge level={riskAnalysis.overallRisk} score={riskAnalysis.riskScore} />}
          </div>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", marginTop: "8px" }}>
            Created {formatRelativeTime(contract.createdAt)}
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            onClick={handleCopy}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.75)",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            <Copy style={{ width: "14px", height: "14px" }} />
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={handleExport}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "10px",
              background: "rgba(99,102,241,0.14)",
              border: "1px solid rgba(99,102,241,0.25)",
              color: "#a5b4fc",
              cursor: "pointer",
              fontSize: "13px",
            }}
          >
            <Download style={{ width: "14px", height: "14px" }} />
            Export PDF
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 14px",
              borderRadius: "10px",
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.18)",
              color: "#f87171",
              cursor: deleting ? "not-allowed" : "pointer",
              fontSize: "13px",
              opacity: deleting ? 0.7 : 1,
            }}
          >
            <Trash2 style={{ width: "14px", height: "14px" }} />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {error && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.2)",
            color: "#f87171",
            fontSize: "13px",
            marginBottom: "16px",
          }}
        >
          {error}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 320px", gap: "20px" }}>
        <div
          style={{
            borderRadius: "16px",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.07)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 18px",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "rgba(255,255,255,0.55)",
              fontSize: "13px",
            }}
          >
            <FileText style={{ width: "15px", height: "15px", color: contractTypeColors[contract.type] || "#6366f1" }} />
            Contract body
          </div>
          <pre
            style={{
              margin: 0,
              padding: "26px",
              fontSize: "13px",
              lineHeight: "1.8",
              fontFamily: "Georgia, serif",
              color: "rgba(255,255,255,0.74)",
              whiteSpace: "pre-wrap",
              overflowX: "auto",
            }}
          >
            {contract.content}
          </pre>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              padding: "18px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <h3 style={{ fontSize: "15px", fontWeight: "700", color: "white", marginBottom: "12px" }}>Risk snapshot</h3>
            {riskAnalysis ? (
              <>
                <div style={{ marginBottom: "10px" }}>
                  <RiskBadge level={riskAnalysis.overallRisk} score={riskAnalysis.riskScore} />
                </div>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", lineHeight: "1.7", marginBottom: "12px" }}>
                  {riskAnalysis.summary}
                </p>
                {riskAnalysis.recommendations.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {riskAnalysis.recommendations.slice(0, 3).map((recommendation) => (
                      <div
                        key={recommendation}
                        style={{
                          padding: "10px 12px",
                          borderRadius: "10px",
                          background: "rgba(99,102,241,0.06)",
                          border: "1px solid rgba(99,102,241,0.14)",
                          color: "rgba(255,255,255,0.58)",
                          fontSize: "12px",
                          lineHeight: "1.6",
                        }}
                      >
                        {recommendation}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
                No risk analysis is available for this contract yet.
              </p>
            )}
          </div>

          <div
            style={{
              padding: "18px",
              borderRadius: "16px",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            <h3 style={{ fontSize: "15px", fontWeight: "700", color: "white", marginBottom: "12px" }}>
              Generated clauses
            </h3>
            {(contract.generatedClauses?.length || 0) === 0 ? (
              <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>
                Clause metadata was not returned for this draft.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {(contract.generatedClauses || []).map((clause) => (
                  <div
                    key={clause.id}
                    style={{
                      padding: "12px",
                      borderRadius: "12px",
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "10px",
                        marginBottom: "6px",
                      }}
                    >
                      <div style={{ fontSize: "12px", fontWeight: "700", color: "white" }}>{clause.title}</div>
                      <RiskBadge level={clause.riskLevel} />
                    </div>
                    <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.52)", lineHeight: "1.6" }}>
                      {clause.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
