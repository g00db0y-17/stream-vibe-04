import { useState, useEffect } from "react";
import { Smartphone, Search, Tag, Flag, Activity, Loader2, Monitor } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FEATURES = [
  { key: "mgmt_mobile_api", label: "Mobile App API System", desc: "REST API endpoints for Android & iOS apps", icon: Smartphone },
  { key: "mgmt_advanced_search", label: "Advanced Search & Filters", desc: "Smart search with category, duration, and sort filters", icon: Search },
  { key: "mgmt_categories_tags", label: "Categories & Tags System", desc: "Content organization with categories and tags", icon: Tag },
  { key: "mgmt_report_moderation", label: "Reporting & Moderation", desc: "User reporting and content moderation system", icon: Flag },
  { key: "mgmt_health_dashboard", label: "Platform Health Monitoring", desc: "System performance and health dashboard", icon: Activity },
];

const AdminPlatformManagement = () => {
  const [settings, setSettings] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "mgmt_%");
      const map: Record<string, boolean> = {};
      FEATURES.forEach((f) => (map[f.key] = false));
      (data || []).forEach((d: any) => { if (d.key in map) map[d.key] = d.value === "true"; });
      setSettings(map);
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(settings)) {
      const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", key).maybeSingle();
      if (existing) await supabase.from("platform_settings").update({ value: String(value) }).eq("key", key);
      else await supabase.from("platform_settings").insert({ key, value: String(value) });
    }
    setSaving(false);
    toast.success("Platform management settings saved!");
  };

  if (loading) return <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Monitor className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Platform Management Tools</h1>
          <p className="text-sm text-muted-foreground">Control platform-wide management systems</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {FEATURES.map((f) => (
          <div key={f.key} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
            <Switch checked={settings[f.key] || false} onCheckedChange={(v) => setSettings((p) => ({ ...p, [f.key]: v }))} />
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={saving}
        className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Settings
      </button>
    </div>
  );
};

export default AdminPlatformManagement;
