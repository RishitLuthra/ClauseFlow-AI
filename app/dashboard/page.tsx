"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Plus,
  Shield,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { contractTypeColors, formatRelativeTime, getContractRiskAnalysis } from "@/lib/contracts";
import type { Contract } from "@/types";

function StatCard({
  icon: Icon,
  label,
  value,
  trend,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  trend?: string;
  color: string;
}) {
  return (
    <div
      style={{
        padding: "24px",
        borderRadius: "16px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.07)",
        transition: "all 0.2s",
      }}
      onMouseEnter={(event) => {
        Object.assign((event.currentTarget as HTMLElement).style, {
          background: "rgba(255,255,255,0.035)",
          borderColor: "rgba(255,255,255,0.12)",
          transform: "translateY(-1px)",
        });
      }}
      onMouseLeave={(event) => {
        Object.assign((event.currentTarget as HTMLElement).style, {
          background: "rgba(255,255,255,0.02)",
          borderColor: "rgba(255,255,255,0.07)",
          transform: "translateY(0)",
        });
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "16px" }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            background: `${color}18`,
            border: `1px solid ${color}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon style={{ width: "18px", height: "18px", color }} />
        </div>
        {trend && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "11px",
              color: "#34d399",
              background: "rgba(16,185,129,0.1)",
              padding: "3px 8px",
              borderRadius: "100px",
            }}
          >
            <TrendingUp style={{ width: "10px", height: "10px" }} />
            {trend}
          </div>
        )}
      </div>
      <div style={{ fontSize: "28px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "4px" }}>{value}</div>
      <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)" }}>{label}</div>
    </div>
  );
}

function RiskBadge({ level, score }: { level: string; score?: number }) {
  const styles: Record<string, { color: string; bg: string }> = {
    high: { color: "#f87171", bg: "rgba(239,68,68,0.1)" },
    medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)" },
    low: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
    safe: { color: "#34d399", bg: "rgba(16,185,129,0.1)" },
  };

  const style = styles[level] || styles.safe;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "3px 8px",
        borderRadius: "6px",
        fontSize: "11px",
        fontWeight: "600",
        background: style.bg,
        color: style.color,
      }}
    >
      {level}
      {score !== undefined ? ` · ${score}` : ""}
    </span>
  );
}

type ActivityItem = {
  id: string;
  type: "contract_created" | "analysis_run";
  description: string;
  timestamp: string;
};

export default function DashboardPage() {
  const [user, setUser] = useState<{ name: string; plan?: string } | null>(null);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("cf_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }

    const fetchContracts = async () => {
      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("cf_token");
        const res = await fetch("/api/contracts?limit=8", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load dashboard data");
        }

        setContracts(data.data || []);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    void fetchContracts();
  }, []);

  const recentContracts = contracts.slice(0, 4);

  const activity = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];

    contracts.forEach((contract) => {
      items.push({
        id: `created-${contract._id}`,
        type: "contract_created",
        description: `Generated ${contract.title}`,
        timestamp: contract.createdAt,
      });

      const risk = getContractRiskAnalysis(contract);
      if (risk?.generatedAt) {
        items.push({
          id: `analysis-${contract._id}`,
          type: "analysis_run",
          description: `Risk analysis completed for ${contract.title}`,
          timestamp: risk.generatedAt,
        });
      }
    });

    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6);
  }, [contracts]);

  const stats = useMemo(() => {
    const allRisks = contracts.flatMap((contract) => getContractRiskAnalysis(contract)?.risks || []);
    const safeContracts = contracts.filter((contract) => {
      const risk = getContractRiskAnalysis(contract);
      return !risk || risk.overallRisk === "safe" || risk.overallRisk === "low";
    }).length;
    const drafts = contracts.filter((contract) => contract.status === "draft").length;

    return [
      { icon: FileText, label: "Total Contracts", value: contracts.length, trend: contracts.length ? `${contracts.length} saved` : undefined, color: "#6366f1" },
      { icon: Shield, label: "Risks Detected", value: allRisks.length, trend: allRisks.length ? "AI flagged clauses" : undefined, color: "#f59e0b" },
      { icon: CheckCircle2, label: "Low-Risk Contracts", value: safeContracts, trend: safeContracts ? "Ready to review" : undefined, color: "#10b981" },
      { icon: Clock, label: "Drafts Pending", value: drafts, color: "#8b5cf6" },
    ];
  }, [contracts]);

  const activityIcons: Record<ActivityItem["type"], React.ElementType> = {
    contract_created: FileText,
    analysis_run: Shield,
  };

  const activityColors: Record<ActivityItem["type"], string> = {
    contract_created: "#6366f1",
    analysis_run: "#f59e0b",
  };

  return (
    <div style={{ maxWidth: "1200px" }}>
      <div
        style={{
          padding: "24px 28px",
          borderRadius: "18px",
          background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))",
          border: "1px solid rgba(99,102,241,0.25)",
          marginBottom: "28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <Sparkles style={{ width: "18px", height: "18px", color: "#a78bfa" }} />
            <span style={{ fontSize: "13px", color: "#a78bfa", fontWeight: "600" }}>AI Ready</span>
          </div>
          <h2 style={{ fontSize: "22px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "4px" }}>
            Good day{user?.name ? `, ${user.name.split(" ")[0]}` : ""}!
          </h2>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)" }}>
            Your saved contracts and recent AI activity now appear here in one place.
          </p>
        </div>
        <Link href="/dashboard/contracts/new" className="btn-primary">
          <Plus style={{ width: "16px", height: "16px" }} />
          Generate Contract
        </Link>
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

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "14px", marginBottom: "28px" }}>
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "20px" }}>
        <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white" }}>Recent Contracts</h3>
            <Link href="/dashboard/contracts" style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#818cf8", textDecoration: "none" }}>
              View all <ChevronRight style={{ width: "12px", height: "12px" }} />
            </Link>
          </div>

          {loading ? (
            <div style={{ padding: "24px", fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>Loading recent contracts...</div>
          ) : recentContracts.length === 0 ? (
            <div style={{ padding: "28px 24px", fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>
              No contracts saved yet. Generate your first draft to populate the dashboard.
            </div>
          ) : (
            <div>
              {recentContracts.map((contract, index) => {
                const risk = getContractRiskAnalysis(contract);

                return (
                  <Link
                    key={contract._id}
                    href={`/dashboard/contracts/${contract._id}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                      padding: "16px 24px",
                      borderBottom: index < recentContracts.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                      textDecoration: "none",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(event) => {
                      (event.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)";
                    }}
                    onMouseLeave={(event) => {
                      (event.currentTarget as HTMLElement).style.background = "transparent";
                    }}
                  >
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "10px",
                        background: `${contractTypeColors[contract.type] || "#6366f1"}20`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <FileText style={{ width: "16px", height: "16px", color: contractTypeColors[contract.type] || "#6366f1" }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "white", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {contract.title}
                      </div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", marginTop: "2px" }}>
                        {contract.type.toUpperCase()} · {formatRelativeTime(contract.createdAt)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                      {risk ? (
                        <RiskBadge level={risk.overallRisk} score={risk.riskScore} />
                      ) : (
                        <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)" }}>Not analyzed</span>
                      )}
                      <span style={{ fontSize: "10px", padding: "2px 8px", borderRadius: "4px", background: contract.status === "final" ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.05)", color: contract.status === "final" ? "#34d399" : "rgba(255,255,255,0.35)" }}>
                        {contract.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white" }}>AI Activity</h3>
          </div>

          <div style={{ padding: "16px" }}>
            {loading ? (
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>Loading recent activity...</div>
            ) : activity.length === 0 ? (
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>No activity yet.</div>
            ) : (
              activity.map((item, index) => {
                const Icon = activityIcons[item.type] || Zap;
                const color = activityColors[item.type] || "#6366f1";

                return (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      gap: "12px",
                      paddingBottom: index < activity.length - 1 ? "16px" : "0",
                      marginBottom: index < activity.length - 1 ? "16px" : "0",
                      borderBottom: index < activity.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                    }}
                  >
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon style={{ width: "14px", height: "14px", color }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)", lineHeight: "1.5" }}>{item.description}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginTop: "3px" }}>{formatRelativeTime(item.timestamp)}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div style={{ margin: "0 16px 16px", padding: "16px", borderRadius: "12px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
              <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)", fontWeight: "600" }}>Workspace Snapshot</span>
              <span style={{ fontSize: "11px", color: "#818cf8" }}>{user?.plan || "Free"} plan</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "rgba(255,255,255,0.4)", marginBottom: "6px" }}>
              <span>Saved contracts</span>
              <span>{contracts.length}</span>
            </div>
            <div style={{ height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  width: `${Math.min(100, contracts.length * 20)}%`,
                  background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                  borderRadius: "2px",
                }}
              />
            </div>
            <Link href="/dashboard/history" style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#a78bfa", textDecoration: "none", marginTop: "10px" }}>
              Review full activity history <ArrowRight style={{ width: "10px", height: "10px" }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
