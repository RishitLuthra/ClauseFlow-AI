"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileText, MoreHorizontal, Plus, Search } from "lucide-react";
import { contractTypeColors, formatRelativeTime, getContractRiskAnalysis } from "@/lib/contracts";
import type { Contract } from "@/types";

function RiskPill({ level, score }: { level: string; score: number }) {
  const colors: Record<string, { color: string; bg: string }> = {
    high: { color: "#f87171", bg: "rgba(239,68,68,0.1)" },
    medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
    low: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
    safe: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
  };

  const style = colors[level] || colors.safe;

  return (
    <span
      style={{
        padding: "3px 8px",
        borderRadius: "6px",
        fontSize: "11px",
        fontWeight: "600",
        background: style.bg,
        color: style.color,
      }}
    >
      {level} · {score}
    </span>
  );
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    const fetchContracts = async () => {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("cf_token");
        const res = await fetch("/api/contracts", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load contracts");
        }

        setContracts(data.data || []);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Failed to load contracts");
      } finally {
        setLoading(false);
      }
    };

    void fetchContracts();
  }, []);

  const filtered = useMemo(() => {
    return contracts.filter((contract) => {
      const matchSearch = contract.title.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === "all" || contract.status === filterStatus;
      const matchType = filterType === "all" || contract.type === filterType;
      return matchSearch && matchStatus && matchType;
    });
  }, [contracts, filterStatus, filterType, search]);

  const selectStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "8px",
    padding: "7px 12px",
    fontSize: "13px",
    color: "rgba(255,255,255,0.7)",
    outline: "none",
    cursor: "pointer",
  };

  return (
    <div style={{ maxWidth: "1100px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "24px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "3px" }}>
            My Contracts
          </h2>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>
            {loading ? "Loading contracts..." : `${contracts.length} total contracts`}
          </p>
        </div>
        <Link href="/dashboard/contracts/new" className="btn-primary" style={{ fontSize: "13px", padding: "9px 18px" }}>
          <Plus style={{ width: "15px", height: "15px" }} /> New Contract
        </Link>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            padding: "7px 12px",
            flex: 1,
            minWidth: "200px",
          }}
        >
          <Search style={{ width: "14px", height: "14px", color: "rgba(255,255,255,0.3)" }} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search contracts..."
            style={{ background: "none", border: "none", outline: "none", fontSize: "13px", color: "white", flex: 1 }}
          />
        </div>

        <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)} style={selectStyle}>
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="final">Final</option>
          <option value="archived">Archived</option>
        </select>

        <select value={filterType} onChange={(event) => setFilterType(event.target.value)} style={selectStyle}>
          <option value="all">All Types</option>
          {["nda", "employment", "service", "partnership", "saas", "freelance", "consulting", "lease", "licensing", "custom"].map((type) => (
            <option key={type} value={type}>
              {type.toUpperCase()}
            </option>
          ))}
        </select>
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
            display: "grid",
            gridTemplateColumns: "2fr 100px 100px 140px 120px 80px",
            padding: "12px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            fontSize: "11px",
            fontWeight: "600",
            color: "rgba(255,255,255,0.3)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          <span>Contract</span>
          <span>Type</span>
          <span>Status</span>
          <span>Risk</span>
          <span>Created</span>
          <span />
        </div>

        {loading ? (
          <div style={{ padding: "60px", textAlign: "center", color: "rgba(255,255,255,0.35)", fontSize: "14px" }}>
            Loading saved contracts...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "60px", textAlign: "center" }}>
            <FileText style={{ width: "40px", height: "40px", color: "rgba(255,255,255,0.1)", margin: "0 auto 12px" }} />
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.3)" }}>
              {contracts.length === 0 ? "No contracts have been saved yet" : "No contracts found"}
            </p>
            <Link
              href="/dashboard/contracts/new"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                marginTop: "12px",
                fontSize: "13px",
                color: "#818cf8",
                textDecoration: "none",
              }}
            >
              <Plus style={{ width: "13px", height: "13px" }} /> Create your first contract
            </Link>
          </div>
        ) : (
          filtered.map((contract, index) => {
            const risk = getContractRiskAnalysis(contract);

            return (
              <Link
                key={contract._id}
                href={`/dashboard/contracts/${contract._id}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 100px 100px 140px 120px 80px",
                  padding: "14px 20px",
                  borderBottom: index < filtered.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                  textDecoration: "none",
                  alignItems: "center",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(event) => {
                  (event.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
                }}
                onMouseLeave={(event) => {
                  (event.currentTarget as HTMLElement).style.background = "transparent";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <div
                    style={{
                      width: "34px",
                      height: "34px",
                      borderRadius: "8px",
                      background: `${contractTypeColors[contract.type] || "#6366f1"}18`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <FileText style={{ width: "15px", height: "15px", color: contractTypeColors[contract.type] || "#6366f1" }} />
                  </div>
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "rgba(255,255,255,0.85)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {contract.title}
                  </span>
                </div>
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>{contract.type}</span>
                <span
                  style={{
                    display: "inline-block",
                    padding: "3px 8px",
                    borderRadius: "5px",
                    fontSize: "11px",
                    fontWeight: "600",
                    background:
                      contract.status === "final"
                        ? "rgba(16,185,129,0.1)"
                        : contract.status === "archived"
                          ? "rgba(255,255,255,0.05)"
                          : "rgba(99,102,241,0.1)",
                    color:
                      contract.status === "final"
                        ? "#34d399"
                        : contract.status === "archived"
                          ? "rgba(255,255,255,0.25)"
                          : "#a5b4fc",
                    width: "fit-content",
                  }}
                >
                  {contract.status}
                </span>
                <span>
                  {risk ? (
                    <RiskPill level={risk.overallRisk} score={risk.riskScore} />
                  ) : (
                    <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)" }}>-</span>
                  )}
                </span>
                <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{formatRelativeTime(contract.createdAt)}</span>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    onClick={(event) => event.preventDefault()}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "rgba(255,255,255,0.25)",
                      padding: "4px",
                      borderRadius: "6px",
                    }}
                    onMouseEnter={(event) => {
                      (event.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)";
                    }}
                    onMouseLeave={(event) => {
                      (event.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.25)";
                    }}
                  >
                    <MoreHorizontal style={{ width: "16px", height: "16px" }} />
                  </button>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
