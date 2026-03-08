import { useState, useEffect } from "react";
import { Construction, Save, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminMaintenance = () => {
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState("We are currently performing scheduled maintenance. We'll be back shortly!");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("platform_settings").select("value").eq("key", "maintenance_mode").single();
      if (data) {
        try {
          const config = JSON.parse(data.value);
          setEnabled(config.enabled || false);
          setMessage(config.message || "");
        } catch {}
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const config = JSON.stringify({ enabled, message });
    const { data } = await supabase.from("platform_settings").select("id").eq("key", "maintenance_mode").single();
    if (data) {
      await supabase.from("platform_settings").update({ value: config }).eq("key", "maintenance_mode");
    } else {
      await supabase.from("platform_settings").insert({ key: "maintenance_mode", value: config });
    }
    toast.success("Maintenance mode settings saved");
    setSaving(false);
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Maintenance Mode</h1>
      <p className="mt-1 text-sm text-muted-foreground">Enable or disable maintenance mode for the platform</p>

      <div className="mt-6 max-w-2xl space-y-5">
        {enabled && (
          <div className="flex items-center gap-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-4">
            <AlertTriangle className="h-5 w-5 text-yellow-400 shrink-0" />
            <p className="text-sm text-foreground font-medium">⚠️ Maintenance mode is currently ACTIVE. Users cannot access the platform.</p>
          </div>
        )}

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Construction className={`h-5 w-5 ${enabled ? "text-yellow-400" : "text-muted-foreground"}`} />
              <div>
                <p className="text-sm font-semibold text-foreground">Maintenance Mode</p>
                <p className="text-xs text-muted-foreground">When enabled, users will see a maintenance page</p>
              </div>
            </div>
            <button onClick={() => setEnabled(!enabled)} className={`relative h-6 w-11 rounded-full transition-colors ${enabled ? "bg-yellow-500" : "bg-muted"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${enabled ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Maintenance Message</label>
          <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>

        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
};

export default AdminMaintenance;