"use client";

import { useState } from "react";
import {
  Users, FileText, Shield, BarChart3, TrendingUp,
  AlertTriangle, Search, MoreHorizontal, Crown,
  Activity, Server, Database, Zap
} from "lucide-react";

const DEMO_USERS = [
  { id: "1", name: "Sarah Chen", email: "sarah@techcorp.com", plan: "pro", role: "user", contracts: 47, lastActive: "2h ago", status: "active" },
  { id: "2", name: "Marcus Williams", email: "marcus@fortune500.com", plan: "enterprise", role: "user", contracts: 203, lastActive: "5m ago", status: "active" },
  { id: "3", name: "Priya Nair", email: "priya@startup.io", plan: "free", role: "user", contracts: 4, lastActive: "1d ago", status: "active" },
  { id: "4", name: "David Kim", email: "david@law.co", plan: "pro", role: "admin", contracts: 89, lastActive: "30m ago", status: "active" },
  { id: "5", name: "Emma Rodriguez", email: "emma@legaltech.ai", plan: "pro", role: "user", contracts: 31, lastActive: "3d ago", status: "inactive" },
];

const planColors: Record<string, { color: string; bg: string }> = {
  free: { color: "rgba(255,255,255,0.4)", bg: "rgba(255,255,255,0.06)" },
  pro: { color: "#a5b4fc", bg: "rgba(99,102,241,0.12)" },
  enterprise: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)" },
};

const SYSTEM_METRICS = [
  { label: "API Latency", value: "142ms", status: "good", icon: Zap, color: "#10b981" },
  { label: "OpenAI API", value: "Operational", status: "good", icon: Activity, color: "#10b981" },
  { label: "MongoDB Atlas", value: "Connected", status: "good", icon: Database, color: "#10b981" },
  { label: "Vector Search", value: "Operational", status: "good", icon: Server, color: "#10b981" },
];

export default function AdminPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "system">("overview");

  const filtered = DEMO_USERS.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { icon: Users, label: "Total Users", value: "2,847", trend: "+124 this month", color: "#6366f1" },
    { icon: FileText, label: "Contracts Generated", value: "18,492", trend: "+847 this week", color: "#8b5cf6" },
    { icon: Shield, label: "Risks Detected", value: "4,219", trend: "Across all contracts", color: "#f59e0b" },
    { icon: TrendingUp, label: "MRR", value: "$41,200", trend: "+18% MoM", color: "#10b981" },
  ];

  return (
    <div style={{ maxWidth: "1100px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <div style={{ padding: "3px 10px", borderRadius: "5px", background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.25)", fontSize: "11px", fontWeight: "700", color: "#fbbf24", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Admin Panel
            </div>
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white" }}>Platform Overview</h2>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "10px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#34d399", animation: "pulse 2s infinite" }} />
          <span style={{ fontSize: "13px", color: "#34d399", fontWeight: "600" }}>All systems operational</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", marginBottom: "24px", background: "rgba(255,255,255,0.03)", padding: "4px", borderRadius: "10px", width: "fit-content" }}>
        {(["overview", "users", "system"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "7px 18px", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: "500", textTransform: "capitalize", transition: "all 0.15s", background: activeTab === tab ? "rgba(99,102,241,0.2)" : "transparent", color: activeTab === tab ? "#a5b4fc" : "rgba(255,255,255,0.4)" }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === "overview" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "14px", marginBottom: "24px" }}>
            {stats.map(s => {
              const Icon = s.icon;
              return (
                <div key={s.label} style={{ padding: "22px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "14px" }}>
                    <Icon style={{ width: "17px", height: "17px", color: s.color }} />
                  </div>
                  <div style={{ fontSize: "26px", fontWeight: "900", fontFamily: "Syne", color: "white", marginBottom: "3px" }}>{s.value}</div>
                  <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)", marginBottom: "4px" }}>{s.label}</div>
                  <div style={{ fontSize: "11px", color: s.color }}>{s.trend}</div>
                </div>
              );
            })}
          </div>

          {/* Charts placeholder */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "16px" }}>
            <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", padding: "24px" }}>
              <h3 style={{ fontSize: "14px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "20px" }}>Contract Generation Trend</h3>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "120px" }}>
                {[40, 65, 45, 80, 55, 90, 70, 95, 60, 85, 75, 100].map((h, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                    <div style={{ width: "100%", height: `${h}%`, borderRadius: "4px 4px 0 0", background: i === 11 ? "linear-gradient(180deg, #6366f1, #8b5cf6)" : "rgba(99,102,241,0.2)", transition: "all 0.3s" }} />
                    {i % 3 === 0 && <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.25)" }}>{["Jan", "Apr", "Jul", "Oct"][i / 3]}</div>}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", padding: "24px" }}>
              <h3 style={{ fontSize: "14px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "20px" }}>Plan Distribution</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {[{ label: "Free", pct: 62, color: "#6366f1" }, { label: "Pro", pct: 31, color: "#8b5cf6" }, { label: "Enterprise", pct: 7, color: "#f59e0b" }].map(p => (
                  <div key={p.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.5)" }}>{p.label}</span>
                      <span style={{ fontSize: "12px", color: p.color }}>{p.pct}%</span>
                    </div>
                    <div style={{ height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${p.pct}%`, background: p.color, borderRadius: "3px" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users tab */}
      {activeTab === "users" && (
        <div>
          <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", padding: "7px 12px", flex: 1 }}>
              <Search style={{ width: "14px", height: "14px", color: "rgba(255,255,255,0.3)" }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users…" style={{ background: "none", border: "none", outline: "none", fontSize: "13px", color: "white", flex: 1 }} />
            </div>
          </div>

          <div style={{ borderRadius: "16px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 120px 80px 80px 100px 60px", padding: "11px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: "11px", fontWeight: "600", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              <span>User</span><span>Plan</span><span>Contracts</span><span>Status</span><span>Last Active</span><span></span>
            </div>
            {filtered.map((u, i) => {
              const pc = planColors[u.plan] || planColors.free;
              return (
                <div key={u.id} style={{ display: "grid", gridTemplateColumns: "2fr 120px 80px 80px 100px 60px", padding: "13px 20px", borderBottom: i < filtered.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", alignItems: "center", transition: "background 0.15s" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", color: "white", flexShrink: 0 }}>
                      {u.name[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: "white", display: "flex", alignItems: "center", gap: "6px" }}>
                        {u.name}
                        {u.role === "admin" && <Crown style={{ width: "11px", height: "11px", color: "#f59e0b" }} />}
                      </div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{u.email}</div>
                    </div>
                  </div>
                  <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: "5px", fontSize: "11px", fontWeight: "600", background: pc.bg, color: pc.color, textTransform: "capitalize" }}>{u.plan}</span>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", fontWeight: "600" }}>{u.contracts}</span>
                  <span style={{ display: "inline-block", padding: "3px 8px", borderRadius: "5px", fontSize: "11px", fontWeight: "600", background: u.status === "active" ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.05)", color: u.status === "active" ? "#34d399" : "rgba(255,255,255,0.3)" }}>{u.status}</span>
                  <span style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{u.lastActive}</span>
                  <button style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.25)", display: "flex", justifyContent: "flex-end" }}>
                    <MoreHorizontal style={{ width: "15px", height: "15px" }} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* System tab */}
      {activeTab === "system" && (
        <div style={{ maxWidth: "660px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            {SYSTEM_METRICS.map(m => {
              const Icon = m.icon;
              return (
                <div key={m.label} style={{ display: "flex", alignItems: "center", gap: "14px", padding: "16px 20px", borderRadius: "12px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div style={{ width: "36px", height: "36px", borderRadius: "9px", background: `${m.color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon style={{ width: "16px", height: "16px", color: m.color }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "13px", fontWeight: "600", color: "white" }}>{m.label}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: m.color }} />
                    <span style={{ fontSize: "13px", color: m.color, fontWeight: "600" }}>{m.value}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ padding: "20px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <h3 style={{ fontSize: "14px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "14px" }}>Environment Variables Status</h3>
            {[
              { key: "MONGODB_URI", status: true },
              { key: "OPENAI_API_KEY", status: true },
              { key: "JWT_SECRET", status: true },
              { key: "NEXT_PUBLIC_APP_URL", status: true },
            ].map(env => (
              <div key={env.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                <span style={{ fontSize: "12px", fontFamily: "monospace", color: "rgba(255,255,255,0.6)" }}>{env.key}</span>
                <span style={{ fontSize: "11px", color: env.status ? "#34d399" : "#f87171" }}>{env.status ? "✓ Set" : "✗ Missing"}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <style>{`@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
    </div>
  );
}
