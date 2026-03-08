import { useState, useEffect } from "react";
import {
  ShieldCheck, KeyRound, Globe, Timer, ClipboardList, Link2, Smartphone, Database,
  Loader2, Save, ChevronDown, ChevronRight, Info
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SecurityFeature {
  key: string;
  label: string;
  description: string;
  icon: any;
  configFields?: { key: string; label: string; type: "number" | "text" | "select"; options?: string[]; default: string }[];
}

const SECURITY_FEATURES: SecurityFeature[] = [
  {
    key: "two_factor_auth",
    label: "Two-Factor Authentication (2FA)",
    description: "Add an additional verification step during login. Supports email OTP and authenticator apps.",
    icon: KeyRound,
    configFields: [
      { key: "2fa_method", label: "Default Method", type: "select", options: ["email_otp", "authenticator_app", "both"], default: "email_otp" },
      { key: "2fa_enforce_admins", label: "Enforce for Admins", type: "select", options: ["yes", "no"], default: "yes" },
    ],
  },
  {
    key: "ip_blocking",
    label: "IP Blocking & Whitelist System",
    description: "Control which IP addresses can access the platform. Block suspicious IPs and whitelist trusted ones.",
    icon: Globe,
    configFields: [
      { key: "ip_auto_detect", label: "Auto-detect Suspicious IPs", type: "select", options: ["enabled", "disabled"], default: "enabled" },
      { key: "ip_country_restrict", label: "Country Restriction", type: "select", options: ["none", "whitelist", "blacklist"], default: "none" },
    ],
  },
  {
    key: "login_rate_limit",
    label: "Login Rate Limit & Brute Force Protection",
    description: "Prevent attackers from guessing passwords by limiting failed login attempts.",
    icon: Timer,
    configFields: [
      { key: "max_login_attempts", label: "Max Failed Attempts", type: "number", default: "5" },
      { key: "lockout_duration_min", label: "Lock Duration (minutes)", type: "number", default: "15" },
      { key: "captcha_after_attempts", label: "CAPTCHA After Attempts", type: "number", default: "3" },
    ],
  },
  {
    key: "admin_activity_log",
    label: "Admin Activity Log System",
    description: "Record all important actions performed in the admin panel with IP and timestamp tracking.",
    icon: ClipboardList,
    configFields: [
      { key: "log_retention_days", label: "Log Retention (days)", type: "number", default: "90" },
      { key: "log_login_events", label: "Log Login Events", type: "select", options: ["yes", "no"], default: "yes" },
      { key: "log_crud_events", label: "Log CRUD Events", type: "select", options: ["yes", "no"], default: "yes" },
    ],
  },
  {
    key: "secure_streaming",
    label: "Secure Video Streaming Link Protection",
    description: "Protect video content with token-based authentication and expiring playback URLs.",
    icon: Link2,
    configFields: [
      { key: "token_expiry_min", label: "Token Expiry (minutes)", type: "number", default: "60" },
      { key: "domain_restrict", label: "Domain Restriction", type: "select", options: ["enabled", "disabled"], default: "enabled" },
      { key: "prevent_direct_share", label: "Block Direct Link Sharing", type: "select", options: ["yes", "no"], default: "yes" },
    ],
  },
  {
    key: "device_management",
    label: "Device Login Management",
    description: "Allow users and admins to view and manage active login sessions across devices.",
    icon: Smartphone,
    configFields: [
      { key: "max_devices", label: "Max Active Devices", type: "number", default: "5" },
      { key: "suspicious_alerts", label: "Suspicious Login Alerts", type: "select", options: ["enabled", "disabled"], default: "enabled" },
    ],
  },
  {
    key: "auto_backup",
    label: "Automatic Backup & Recovery System",
    description: "Protect platform data with scheduled automatic database backups.",
    icon: Database,
    configFields: [
      { key: "backup_frequency", label: "Backup Frequency", type: "select", options: ["daily", "weekly", "monthly"], default: "daily" },
      { key: "backup_retention", label: "Retention Count", type: "number", default: "7" },
    ],
  },
];

const AdminSecuritySettings = () => {
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [configs, setConfigs] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "security_%");
      const t: Record<string, boolean> = {};
      const c: Record<string, string> = {};
      SECURITY_FEATURES.forEach((f) => {
        t[f.key] = false;
        f.configFields?.forEach((cf) => {
          c[`${f.key}_${cf.key}`] = cf.default;
        });
      });
      (data || []).forEach((d: any) => {
        const k = d.key.replace("security_", "");
        if (k in t) {
          t[k] = d.value === "true";
        } else {
          c[k] = d.value;
        }
      });
      setToggles(t);
      setConfigs(c);
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const upserts: { key: string; value: string }[] = [];

    Object.entries(toggles).forEach(([k, v]) => {
      upserts.push({ key: `security_${k}`, value: String(v) });
    });
    Object.entries(configs).forEach(([k, v]) => {
      upserts.push({ key: `security_${k}`, value: v });
    });

    for (const item of upserts) {
      await supabase.from("platform_settings").upsert(item, { onConflict: "key" });
    }

    toast.success("Security settings saved successfully!");
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground">
            <ShieldCheck className="h-7 w-7 text-primary" />
            Security Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage platform security features and access controls
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>

      {/* Overview stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Active Features</p>
          <p className="mt-1 text-2xl font-bold text-primary">
            {Object.values(toggles).filter(Boolean).length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Features</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{SECURITY_FEATURES.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Security Level</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">
            {Object.values(toggles).filter(Boolean).length >= 5 ? "High" : Object.values(toggles).filter(Boolean).length >= 3 ? "Medium" : "Low"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Status</p>
          <p className="mt-1 text-2xl font-bold text-foreground">Active</p>
        </div>
      </div>

      {/* Feature toggles */}
      <div className="mt-6 space-y-3">
        {SECURITY_FEATURES.map((feature) => {
          const Icon = feature.icon;
          const isOn = toggles[feature.key] || false;
          const isExpanded = expanded === feature.key;

          return (
            <div
              key={feature.key}
              className="rounded-xl border border-border bg-card overflow-hidden"
            >
              <div className="flex items-center gap-4 p-4">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isOn ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-foreground">{feature.label}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-1">{feature.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  {/* Toggle */}
                  <button
                    onClick={() => setToggles((prev) => ({ ...prev, [feature.key]: !prev[feature.key] }))}
                    className={`relative h-6 w-11 rounded-full transition-colors ${isOn ? "bg-primary" : "bg-muted"}`}
                  >
                    <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-background shadow transition-transform ${isOn ? "translate-x-5" : "translate-x-0.5"}`} />
                  </button>
                  {/* Expand config */}
                  {feature.configFields && (
                    <button
                      onClick={() => setExpanded(isExpanded ? null : feature.key)}
                      className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>

              {/* Config panel */}
              {isExpanded && feature.configFields && (
                <div className="border-t border-border bg-secondary/30 px-4 py-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Configuration for {feature.label}</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {feature.configFields.map((cf) => {
                      const configKey = `${feature.key}_${cf.key}`;
                      return (
                        <div key={cf.key}>
                          <label className="text-xs font-medium text-foreground">{cf.label}</label>
                          {cf.type === "select" ? (
                            <select
                              value={configs[configKey] || cf.default}
                              onChange={(e) => setConfigs((prev) => ({ ...prev, [configKey]: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            >
                              {cf.options?.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={cf.type}
                              value={configs[configKey] || cf.default}
                              onChange={(e) => setConfigs((prev) => ({ ...prev, [configKey]: e.target.value }))}
                              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminSecuritySettings;
