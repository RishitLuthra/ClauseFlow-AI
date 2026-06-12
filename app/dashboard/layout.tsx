"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, FileText, Shield, History, Settings, LogOut,
  Sparkles, Bell, Search, ChevronRight, Menu, X, User, Crown,
  BarChart3, Plus
} from "lucide-react";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/contracts/new", icon: Plus, label: "New Contract" },
  { href: "/dashboard/contracts", icon: FileText, label: "My Contracts" },
  { href: "/dashboard/analysis", icon: Shield, label: "Risk Analysis" },
  { href: "/dashboard/history", icon: History, label: "History" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

function Sidebar({ collapsed, setCollapsed }: { collapsed: boolean; setCollapsed: (v: boolean) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; plan: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("cf_user");
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("cf_token");
    localStorage.removeItem("cf_user");
    router.push("/");
  };

  return (
    <aside style={{
      width: collapsed ? "72px" : "240px",
      minHeight: "100vh",
      background: "rgba(255,255,255,0.015)",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      flexDirection: "column",
      transition: "width 0.25s ease",
      position: "sticky",
      top: 0,
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: "12px", minHeight: "64px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Sparkles style={{ width: "18px", height: "18px", color: "white" }} />
        </div>
        {!collapsed && (
          <span style={{ fontSize: "16px", fontWeight: "700", color: "white", fontFamily: "Syne, sans-serif", whiteSpace: "nowrap", overflow: "hidden" }}>
            ClauseFlow <span style={{ background: "linear-gradient(135deg, #6366f1, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI</span>
          </span>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: "2px" }}>
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link key={href} href={href} title={collapsed ? label : undefined} style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: collapsed ? "10px 12px" : "10px 14px",
              borderRadius: "10px",
              textDecoration: "none",
              transition: "all 0.15s",
              background: isActive ? "rgba(99,102,241,0.15)" : "transparent",
              border: isActive ? "1px solid rgba(99,102,241,0.25)" : "1px solid transparent",
              color: isActive ? "#a5b4fc" : "rgba(255,255,255,0.5)",
            }}
            onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
            onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <Icon style={{ width: "17px", height: "17px", flexShrink: 0 }} />
              {!collapsed && <span style={{ fontSize: "13px", fontWeight: "500", whiteSpace: "nowrap" }}>{label}</span>}
              {!collapsed && isActive && <ChevronRight style={{ width: "12px", height: "12px", marginLeft: "auto", opacity: 0.6 }} />}
            </Link>
          );
        })}
      </nav>

      {/* User + Collapse */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "12px 8px" }}>
        {user && !collapsed && (
          <div style={{ padding: "10px 12px", borderRadius: "10px", background: "rgba(255,255,255,0.03)", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: "700", color: "white", flexShrink: 0 }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: "12px", fontWeight: "600", color: "white", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
                <div style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Crown style={{ width: "9px", height: "9px", color: "#f59e0b" }} />
                  {user.plan || "Free"} plan
                </div>
              </div>
            </div>
          </div>
        )}
        <button onClick={handleLogout} title={collapsed ? "Logout" : undefined} style={{ display: "flex", alignItems: "center", gap: "10px", width: "100%", padding: collapsed ? "10px 12px" : "10px 14px", borderRadius: "10px", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.4)", transition: "all 0.15s" }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.08)"; (e.currentTarget as HTMLElement).style.color = "#f87171"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}
        >
          <LogOut style={{ width: "16px", height: "16px", flexShrink: 0 }} />
          {!collapsed && <span style={{ fontSize: "13px" }}>Logout</span>}
        </button>
        <button onClick={() => setCollapsed(!collapsed)} style={{ display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start", gap: "10px", width: "100%", padding: "8px 12px", borderRadius: "8px", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.25)", marginTop: "4px", transition: "all 0.15s" }}>
          {collapsed ? <Menu style={{ width: "15px", height: "15px" }} /> : <><X style={{ width: "14px", height: "14px" }} /><span style={{ fontSize: "12px" }}>Collapse</span></>}
        </button>
      </div>
    </aside>
  );
}

function TopBar() {
  const pathname = usePathname();
  let title = "Dashboard";
  if (pathname === "/dashboard/contracts") title = "My Contracts";
  else if (pathname === "/dashboard/contracts/new") title = "New Contract";
  else if (pathname.startsWith("/dashboard/contracts/")) title = "Contract Details";
  else if (pathname === "/dashboard/analysis") title = "Risk Analysis";
  else if (pathname === "/dashboard/history") title = "History";
  else if (pathname === "/dashboard/settings") title = "Settings";

  return (
    <header style={{ height: "64px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", background: "rgba(255,255,255,0.01)", flexShrink: 0 }}>
      <h1 style={{ fontSize: "18px", fontWeight: "700", fontFamily: "Syne, sans-serif", color: "white" }}>{title}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "10px", padding: "8px 14px" }}>
          <Search style={{ width: "14px", height: "14px", color: "rgba(255,255,255,0.3)" }} />
          <input placeholder="Search contracts..." style={{ background: "none", border: "none", outline: "none", fontSize: "13px", color: "white", width: "160px" }} />
        </div>
        <button style={{ width: "36px", height: "36px", borderRadius: "10px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" }}>
          <Bell style={{ width: "15px", height: "15px", color: "rgba(255,255,255,0.5)" }} />
          <span style={{ position: "absolute", top: "6px", right: "6px", width: "6px", height: "6px", borderRadius: "50%", background: "#6366f1" }} />
        </button>
      </div>
    </header>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("cf_token");
    if (!token) router.push("/auth/login");
  }, [router]);

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)" }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <TopBar />
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
