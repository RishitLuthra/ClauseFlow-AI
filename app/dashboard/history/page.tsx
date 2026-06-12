"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Copy,
  Download,
  Eye,
  FileText,
  MoreHorizontal,
  Search,
  Shield,
  Trash2,
} from "lucide-react";
import { contractTypeColors, getContractRiskAnalysis } from "@/lib/contracts";
import type { Contract } from "@/types";

interface HistoryItem {
  id: string;
  contractId: string;
  content: string;
  title: string;
  contractType: string;
  type: "contract_created" | "analysis_run";
  riskLevel?: string;
  riskScore?: number;
  status?: string;
  timestamp: string;
  meta: string;
}

const typeConfig = {
  contract_created: { icon: FileText, color: "#6366f1", bg: "rgba(99,102,241,0.12)", label: "Generated" },
  analysis_run: { icon: Shield, color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Analyzed" },
};

const riskColors: Record<string, { color: string; bg: string }> = {
  high: { color: "#f87171", bg: "rgba(239,68,68,0.1)" },
  medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
  low: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
  safe: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
};

function formatDate(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function groupByDate(items: HistoryItem[]) {
  const groups: Record<string, HistoryItem[]> = {};

  items.forEach((item) => {
    const date = new Date(item.timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);

    let key = "Older";
    if (diffDays === 0) key = "Today";
    else if (diffDays === 1) key = "Yesterday";
    else if (diffDays < 7) key = "This week";
    else if (diffDays < 30) key = "This month";

    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });

  return groups;
}

function buildHistoryItems(contracts: Contract[]): HistoryItem[] {
  const items: HistoryItem[] = [];

  contracts.forEach((contract) => {
    const risk = getContractRiskAnalysis(contract);
    const clauseCount = contract.generatedClauses?.length || 0;

    items.push({
      id: `created-${contract._id}`,
      contractId: contract._id,
      content: contract.content,
      title: contract.title,
      contractType: contract.type,
      type: "contract_created",
      riskLevel: risk?.overallRisk,
      riskScore: risk?.riskScore,
      status: contract.status,
      timestamp: contract.createdAt,
      meta: `${clauseCount} clause${clauseCount === 1 ? "" : "s"} generated`,
    });

    if (risk?.generatedAt) {
      items.push({
        id: `analysis-${contract._id}`,
        contractId: contract._id,
        content: contract.content,
        title: contract.title,
        contractType: contract.type,
        type: "analysis_run",
        riskLevel: risk.overallRisk,
        riskScore: risk.riskScore,
        status: contract.status,
        timestamp: risk.generatedAt,
        meta: `${risk.risks.length} risk${risk.risks.length === 1 ? "" : "s"} detected`,
      });
    }
  });

  return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export default function HistoryPage() {
  const router = useRouter();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          throw new Error(data.error || "Failed to load contract history");
        }

        setContracts(data.data || []);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Failed to load contract history");
      } finally {
        setLoading(false);
      }
    };

    void fetchContracts();
  }, []);

  const historyItems = useMemo(() => buildHistoryItems(contracts), [contracts]);

  const filtered = useMemo(() => {
    return historyItems.filter((item) => {
      const matchSearch = item.title.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === "all" || item.type === filterType;
      return matchSearch && matchType;
    });
  }, [filterType, historyItems, search]);

  const grouped = groupByDate(filtered);
  const groupOrder = ["Today", "Yesterday", "This week", "This month", "Older"];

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

  const exportPdf = async (title: string, content: string) => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const lines = doc.splitTextToSize(content, 180);
    let y = 20;

    for (const line of lines) {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }

      doc.text(line, 15, y);
      y += 5;
    }

    doc.save(`${title || "contract"}.pdf`);
  };

  const deleteContract = async (contractId: string) => {
    const confirmed = window.confirm("Delete this contract?");
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("cf_token");
      const res = await fetch(`/api/contracts/${contractId}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete contract");
      }

      setContracts((currentContracts) => currentContracts.filter((contract) => contract._id !== contractId));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Failed to delete contract");
    } finally {
      setOpenMenu(null);
    }
  };

  return (
    <div style={{ maxWidth: "860px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "4px" }}>
          Document History
        </h2>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>
          {loading ? "Loading activity..." : `${historyItems.length} total activities across saved contracts`}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "24px" }}>
        {[
          { label: "Contracts Generated", value: historyItems.filter((item) => item.type === "contract_created").length, color: "#6366f1", bg: "rgba(99,102,241,0.08)" },
          { label: "Analyses Run", value: historyItems.filter((item) => item.type === "analysis_run").length, color: "#f59e0b", bg: "rgba(245,158,11,0.08)" },
          { label: "Contracts Saved", value: contracts.length, color: "#10b981", bg: "rgba(16,185,129,0.08)" },
          { label: "High Risks Found", value: historyItems.filter((item) => item.riskLevel === "high").length, color: "#f87171", bg: "rgba(239,68,68,0.08)" },
        ].map((stat) => (
          <div key={stat.label} style={{ padding: "16px", borderRadius: "12px", background: stat.bg, border: `1px solid ${stat.color}20`, textAlign: "center" }}>
            <div style={{ fontSize: "26px", fontWeight: "900", fontFamily: "Syne, sans-serif", color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "7px 12px", flex: 1, minWidth: "200px" }}>
          <Search style={{ width: "14px", height: "14px", color: "rgba(255,255,255,0.3)" }} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search history..."
            style={{ background: "none", border: "none", outline: "none", fontSize: "13px", color: "white", flex: 1 }}
          />
        </div>
        <select value={filterType} onChange={(event) => setFilterType(event.target.value)} style={selectStyle}>
          <option value="all">All Actions</option>
          <option value="contract_created">Generated</option>
          <option value="analysis_run">Analyzed</option>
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

      {loading ? (
        <div style={{ padding: "60px", textAlign: "center", borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)" }}>
          Loading history...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "60px", textAlign: "center", borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
          <Calendar style={{ width: "40px", height: "40px", color: "rgba(255,255,255,0.1)", margin: "0 auto 12px" }} />
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.3)" }}>
            {contracts.length === 0 ? "Generate a contract to start building history" : "No history found matching your filters"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {groupOrder.filter((groupKey) => grouped[groupKey]?.length > 0).map((groupKey) => (
            <div key={groupKey}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                <span style={{ fontSize: "12px", fontWeight: "700", color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  {groupKey}
                </span>
                <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.06)" }} />
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.2)" }}>{grouped[groupKey].length} items</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {grouped[groupKey].map((item) => {
                  const config = typeConfig[item.type];
                  const Icon = config.icon;
                  const riskConfig = item.riskLevel ? riskColors[item.riskLevel] : null;

                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "14px",
                        padding: "14px 18px",
                        borderRadius: "12px",
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        transition: "all 0.15s",
                        position: "relative",
                      }}
                      onMouseEnter={(event) => {
                        (event.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.035)";
                        (event.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.1)";
                      }}
                      onMouseLeave={(event) => {
                        (event.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
                        (event.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
                      }}
                    >
                      <div style={{ width: "36px", height: "36px", borderRadius: "9px", background: config.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                        <Icon style={{ width: "16px", height: "16px", color: config.color }} />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <button
                            onClick={() => router.push(`/dashboard/contracts/${item.contractId}`)}
                            style={{
                              fontSize: "13px",
                              fontWeight: "600",
                              color: "rgba(255,255,255,0.85)",
                              background: "none",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              maxWidth: "320px",
                              textAlign: "left",
                            }}
                          >
                            {item.title}
                          </button>
                          <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "4px", background: `${contractTypeColors[item.contractType] || "#6366f1"}18`, color: contractTypeColors[item.contractType] || "#6366f1", textTransform: "uppercase", flexShrink: 0 }}>
                            {item.contractType}
                          </span>
                          {riskConfig && item.riskLevel && (
                            <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "4px", background: riskConfig.bg, color: riskConfig.color, fontWeight: "600", flexShrink: 0 }}>
                              {item.riskLevel}
                              {item.riskScore ? ` · ${item.riskScore}` : ""}
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "3px" }}>
                          <span style={{ fontSize: "11px", padding: "1px 7px", borderRadius: "4px", background: config.bg, color: config.color, fontWeight: "600" }}>{config.label}</span>
                          <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)" }}>{item.meta}</span>
                        </div>
                      </div>

                      <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", flexShrink: 0 }}>{formatDate(item.timestamp)}</span>

                      <div style={{ position: "relative", flexShrink: 0 }}>
                        <button
                          onClick={() => setOpenMenu(openMenu === item.id ? null : item.id)}
                          style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.25)", padding: "4px", borderRadius: "6px", display: "flex" }}
                          onMouseEnter={(event) => {
                            (event.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.6)";
                          }}
                          onMouseLeave={(event) => {
                            (event.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.25)";
                          }}
                        >
                          <MoreHorizontal style={{ width: "16px", height: "16px" }} />
                        </button>
                        {openMenu === item.id && (
                          <div
                            style={{
                              position: "absolute",
                              right: 0,
                              top: "100%",
                              marginTop: "4px",
                              zIndex: 10,
                              background: "rgba(15,17,40,0.98)",
                              border: "1px solid rgba(255,255,255,0.1)",
                              borderRadius: "10px",
                              padding: "6px",
                              minWidth: "170px",
                              boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
                            }}
                            onMouseLeave={() => setOpenMenu(null)}
                          >
                            {[
                              {
                                icon: Eye,
                                label: "View Contract",
                                color: "rgba(255,255,255,0.7)",
                                onClick: () => router.push(`/dashboard/contracts/${item.contractId}`),
                              },
                              {
                                icon: Copy,
                                label: "Copy Content",
                                color: "rgba(255,255,255,0.7)",
                                onClick: () => navigator.clipboard.writeText(item.content),
                              },
                              {
                                icon: Download,
                                label: "Export PDF",
                                color: "#34d399",
                                onClick: () => void exportPdf(item.title, item.content),
                              },
                              {
                                icon: Trash2,
                                label: "Delete",
                                color: "#f87171",
                                onClick: () => void deleteContract(item.contractId),
                              },
                            ].map((action) => {
                              const ActionIcon = action.icon;
                              return (
                                <button
                                  key={action.label}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "8px",
                                    width: "100%",
                                    padding: "8px 12px",
                                    borderRadius: "7px",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                    color: action.color,
                                    fontSize: "13px",
                                    transition: "background 0.1s",
                                    textAlign: "left",
                                  }}
                                  onMouseEnter={(event) => {
                                    (event.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
                                  }}
                                  onMouseLeave={(event) => {
                                    (event.currentTarget as HTMLElement).style.background = "transparent";
                                  }}
                                  onClick={() => {
                                    action.onClick();
                                    setOpenMenu(null);
                                  }}
                                >
                                  <ActionIcon style={{ width: "14px", height: "14px" }} />
                                  {action.label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
