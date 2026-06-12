"use client";

import { useState, useEffect } from "react";
import {
  User, Bell, Shield, CreditCard, Key, Globe,
  Save, Check, Crown, Zap, ArrowRight, Eye, EyeOff
} from "lucide-react";

const TAB_ICONS: Record<string, React.ElementType> = {
  Profile: User, Notifications: Bell, Security: Shield,
  Billing: CreditCard, "API Keys": Key,
};

const inputStyle: React.CSSProperties = {
  width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "10px", padding: "11px 14px", fontSize: "14px", color: "white",
  outline: "none", transition: "all 0.2s",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "12px", fontWeight: "600",
  color: "rgba(255,255,255,0.45)", marginBottom: "6px",
  textTransform: "uppercase", letterSpacing: "0.05em",
};

function onFocus(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.target.style.borderColor = "rgba(99,102,241,0.5)";
  e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.1)";
}
function onBlur(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.target.style.borderColor = "rgba(255,255,255,0.08)";
  e.target.style.boxShadow = "none";
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      style={{
        width: "44px", height: "24px", borderRadius: "12px", border: "none", cursor: "pointer",
        background: checked ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "rgba(255,255,255,0.1)",
        position: "relative", transition: "all 0.2s", flexShrink: 0,
      }}
    >
      <span style={{
        position: "absolute", top: "3px", left: checked ? "23px" : "3px",
        width: "18px", height: "18px", borderRadius: "50%", background: "white",
        transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
      }} />
    </button>
  );
}

function SaveButton({ onClick, saved }: { onClick: () => void; saved: boolean }) {
  return (
    <button
      onClick={onClick}
      className={saved ? "" : "btn-primary"}
      style={saved ? { display: "flex", alignItems: "center", gap: "6px", padding: "9px 20px", borderRadius: "10px", background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", fontSize: "13px", cursor: "default" } : { fontSize: "13px", padding: "9px 20px" }}
    >
      {saved ? <><Check style={{ width: "14px", height: "14px" }} /> Saved!</> : <><Save style={{ width: "14px", height: "14px" }} /> Save Changes</>}
    </button>
  );
}

function ProfileTab() {
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name: "Alex Johnson", email: "alex@company.com", company: "TechCorp Inc.", role: "General Counsel", timezone: "America/New_York", language: "en" });

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "560px" }}>
      {/* Avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "20px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: "800", color: "white", fontFamily: "Syne" }}>
          {form.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: "16px", fontWeight: "700", color: "white", fontFamily: "Syne" }}>{form.name}</div>
          <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>{form.email}</div>
          <button style={{ marginTop: "6px", fontSize: "12px", color: "#818cf8", background: "none", border: "none", cursor: "pointer", padding: 0 }}>Change avatar</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
        {[{ key: "name", label: "Full Name", placeholder: "Your full name" }, { key: "email", label: "Email Address", placeholder: "your@email.com" }, { key: "company", label: "Company", placeholder: "Company name" }, { key: "role", label: "Role / Title", placeholder: "Your role" }].map(f => (
          <div key={f.key}>
            <label style={labelStyle}>{f.label}</label>
            <input value={(form as Record<string, string>)[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
        <div>
          <label style={labelStyle}><Globe style={{ display: "inline", width: "11px", marginRight: "4px" }} />Timezone</label>
          <select value={form.timezone} onChange={e => setForm(p => ({ ...p, timezone: e.target.value }))} style={{ ...inputStyle, cursor: "pointer" }} onFocus={onFocus} onBlur={onBlur}>
            {["America/New_York", "America/Los_Angeles", "America/Chicago", "Europe/London", "Europe/Paris", "Asia/Tokyo", "Asia/Kolkata", "Australia/Sydney"].map(tz => (
              <option key={tz} value={tz}>{tz.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Language</label>
          <select value={form.language} onChange={e => setForm(p => ({ ...p, language: e.target.value }))} style={{ ...inputStyle, cursor: "pointer" }} onFocus={onFocus} onBlur={onBlur}>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="de">German</option>
          </select>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <SaveButton onClick={handleSave} saved={saved} />
      </div>
    </div>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    contractGenerated: true, analysisComplete: true, highRisk: true,
    weeklyReport: false, productUpdates: true, securityAlerts: true,
    emailDigest: false, browserPush: true,
  });
  const [saved, setSaved] = useState(false);

  const items = [
    { key: "contractGenerated", label: "Contract Generated", desc: "When AI finishes generating a contract" },
    { key: "analysisComplete", label: "Analysis Complete", desc: "When risk analysis finishes" },
    { key: "highRisk", label: "High Risk Detected", desc: "When a contract has high-risk clauses" },
    { key: "weeklyReport", label: "Weekly Summary", desc: "Weekly usage and activity digest" },
    { key: "productUpdates", label: "Product Updates", desc: "New features and improvements" },
    { key: "securityAlerts", label: "Security Alerts", desc: "Account security notifications" },
    { key: "emailDigest", label: "Email Digest", desc: "Daily email digest of activity" },
    { key: "browserPush", label: "Browser Notifications", desc: "Real-time browser push notifications" },
  ];

  return (
    <div style={{ maxWidth: "520px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "20px" }}>
        {items.map(item => (
          <div key={item.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: "10px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "white", marginBottom: "2px" }}>{item.label}</div>
              <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.35)" }}>{item.desc}</div>
            </div>
            <Toggle checked={(prefs as Record<string, boolean>)[item.key]} onChange={v => setPrefs(p => ({ ...p, [item.key]: v }))} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <SaveButton onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }} saved={saved} />
      </div>
    </div>
  );
}

function SecurityTab() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saved, setSaved] = useState(false);
  const [twoFA, setTwoFA] = useState(false);

  return (
    <div style={{ maxWidth: "520px", display: "flex", flexDirection: "column", gap: "20px" }}>
      <div style={{ padding: "20px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "16px" }}>Change Password</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {[{ label: "Current Password", show: showCurrent, toggle: () => setShowCurrent(!showCurrent) }, { label: "New Password", show: showNew, toggle: () => setShowNew(!showNew) }].map(f => (
            <div key={f.label} style={{ position: "relative" }}>
              <label style={labelStyle}>{f.label}</label>
              <input type={f.show ? "text" : "password"} placeholder="••••••••••" style={{ ...inputStyle, paddingRight: "44px" }} onFocus={onFocus} onBlur={onBlur} />
              <button type="button" onClick={f.toggle} style={{ position: "absolute", right: "14px", bottom: "12px", background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.3)" }}>
                {f.show ? <EyeOff style={{ width: "15px", height: "15px" }} /> : <Eye style={{ width: "15px", height: "15px" }} />}
              </button>
            </div>
          ))}
        </div>
        <div style={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
          <SaveButton onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2500); }} saved={saved} />
        </div>
      </div>

      <div style={{ padding: "20px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
          <div>
            <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "2px" }}>Two-Factor Authentication</h3>
            <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Add an extra layer of security to your account</p>
          </div>
          <Toggle checked={twoFA} onChange={setTwoFA} />
        </div>
        {twoFA && <div style={{ marginTop: "12px", padding: "12px", borderRadius: "8px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", fontSize: "12px", color: "#34d399" }}>✓ 2FA is enabled. Your account is secured.</div>}
      </div>

      <div style={{ padding: "20px", borderRadius: "14px", background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)" }}>
        <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne", color: "white", marginBottom: "8px" }}>Danger Zone</h3>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginBottom: "14px" }}>Permanently delete your account and all associated data.</p>
        <button style={{ padding: "9px 18px", borderRadius: "9px", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
          Delete Account
        </button>
      </div>
    </div>
  );
}

function BillingTab() {
  const plans = [
    { name: "Free", price: "$0/mo", features: ["5 contracts/month", "Basic risk analysis", "PDF export"], current: true, highlight: false },
    { name: "Pro", price: "$49/mo", features: ["Unlimited contracts", "Advanced analysis", "RAG-powered search", "API access"], current: false, highlight: true },
    { name: "Enterprise", price: "Custom", features: ["Everything in Pro", "SSO & SAML", "Audit logs", "SLA guarantee"], current: false, highlight: false },
  ];

  return (
    <div style={{ maxWidth: "660px" }}>
      <div style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "12px" }}>
        <Crown style={{ width: "18px", height: "18px", color: "#f59e0b", flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "13px", fontWeight: "600", color: "white" }}>You're on the Free plan</div>
          <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>4 of 5 contracts used this month. Upgrade for unlimited access.</div>
        </div>
        <div style={{ height: "6px", width: "100px", background: "rgba(255,255,255,0.08)", borderRadius: "3px", overflow: "hidden", flexShrink: 0 }}>
          <div style={{ height: "100%", width: "80%", background: "linear-gradient(90deg, #6366f1, #8b5cf6)" }} />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "14px" }}>
        {plans.map(plan => (
          <div key={plan.name} style={{ padding: "20px", borderRadius: "14px", background: plan.highlight ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.02)", border: plan.current ? "1px solid rgba(16,185,129,0.4)" : plan.highlight ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.07)" }}>
            {plan.current && <div style={{ fontSize: "10px", fontWeight: "700", color: "#34d399", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "8px" }}>✓ Current Plan</div>}
            <div style={{ fontSize: "17px", fontWeight: "800", fontFamily: "Syne", color: "white", marginBottom: "4px" }}>{plan.name}</div>
            <div style={{ fontSize: "22px", fontWeight: "900", fontFamily: "Syne", color: plan.highlight ? "#a5b4fc" : "white", marginBottom: "14px" }}>{plan.price}</div>
            <ul style={{ listStyle: "none", padding: 0, margin: "0 0 16px", display: "flex", flexDirection: "column", gap: "7px" }}>
              {plan.features.map(f => <li key={f} style={{ fontSize: "12px", color: "rgba(255,255,255,0.55)", display: "flex", gap: "6px" }}><span style={{ color: "#34d399" }}>✓</span>{f}</li>)}
            </ul>
            {!plan.current && (
              <button style={{ width: "100%", padding: "9px", borderRadius: "8px", background: plan.highlight ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "rgba(255,255,255,0.06)", border: plan.highlight ? "none" : "1px solid rgba(255,255,255,0.1)", color: "white", fontSize: "13px", cursor: "pointer", fontWeight: "600", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}>
                {plan.name === "Enterprise" ? "Contact Sales" : "Upgrade"} <ArrowRight style={{ width: "13px", height: "13px" }} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function APIKeysTab() {
  const [apiKey] = useState("cf_live_sk_•••••••••••••••••••••••••••••••••••T9Kx");
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("cf_live_sk_example_key_here");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: "560px" }}>
      <div style={{ padding: "20px", borderRadius: "14px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <h3 style={{ fontSize: "15px", fontWeight: "700", fontFamily: "Syne", color: "white" }}>API Key</h3>
          <span style={{ fontSize: "11px", padding: "3px 8px", borderRadius: "5px", background: "rgba(16,185,129,0.1)", color: "#34d399" }}>Active</span>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <div style={{ flex: 1, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "9px", padding: "11px 14px", fontFamily: "monospace", fontSize: "13px", color: "rgba(255,255,255,0.6)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {showKey ? "cf_live_sk_example_key_here_T9Kx" : apiKey}
          </div>
          <button onClick={() => setShowKey(!showKey)} style={{ padding: "11px 14px", borderRadius: "9px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", cursor: "pointer", color: "rgba(255,255,255,0.5)", display: "flex", alignItems: "center" }}>
            {showKey ? <EyeOff style={{ width: "15px", height: "15px" }} /> : <Eye style={{ width: "15px", height: "15px" }} />}
          </button>
          <button onClick={handleCopy} style={{ padding: "11px 14px", borderRadius: "9px", background: copied ? "rgba(16,185,129,0.15)" : "rgba(255,255,255,0.04)", border: copied ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(255,255,255,0.08)", cursor: "pointer", color: copied ? "#34d399" : "rgba(255,255,255,0.5)", fontSize: "12px", whiteSpace: "nowrap" }}>
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
        <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.3)", marginTop: "10px" }}>
          Keep this key secure. Do not share it publicly or commit it to source control.
        </p>
      </div>

      <div style={{ padding: "16px 20px", borderRadius: "12px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)", marginBottom: "16px" }}>
        <div style={{ fontSize: "13px", fontWeight: "600", color: "#fbbf24", marginBottom: "6px" }}>API Usage</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
          {[{ label: "Requests today", value: "43" }, { label: "This month", value: "1,847" }, { label: "Rate limit", value: "100/min" }].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne", color: "white" }}>{s.value}</div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <button style={{ display: "flex", alignItems: "center", gap: "8px", padding: "11px 18px", borderRadius: "10px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", fontSize: "13px", cursor: "pointer", fontWeight: "600" }}>
        <Key style={{ width: "14px", height: "14px" }} /> Regenerate API Key
      </button>
    </div>
  );
}

const TABS = ["Profile", "Notifications", "Security", "Billing", "API Keys"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("Profile");

  return (
    <div style={{ maxWidth: "860px" }}>
      <div style={{ marginBottom: "28px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "800", fontFamily: "Syne, sans-serif", color: "white", marginBottom: "4px" }}>Settings</h2>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)" }}>Manage your account preferences and integrations</p>
      </div>

      <div style={{ display: "flex", gap: "24px" }}>
        {/* Sidebar tabs */}
        <div style={{ width: "180px", flexShrink: 0 }}>
          <nav style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {TABS.map(tab => {
              const Icon = TAB_ICONS[tab];
              const isActive = activeTab === tab;
              return (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 14px", borderRadius: "10px", border: isActive ? "1px solid rgba(99,102,241,0.3)" : "1px solid transparent", background: isActive ? "rgba(99,102,241,0.12)" : "transparent", color: isActive ? "#a5b4fc" : "rgba(255,255,255,0.5)", fontSize: "13px", fontWeight: "500", cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <Icon style={{ width: "15px", height: "15px", flexShrink: 0 }} />
                  {tab}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {activeTab === "Profile" && <ProfileTab />}
          {activeTab === "Notifications" && <NotificationsTab />}
          {activeTab === "Security" && <SecurityTab />}
          {activeTab === "Billing" && <BillingTab />}
          {activeTab === "API Keys" && <APIKeysTab />}
        </div>
      </div>
    </div>
  );
}
