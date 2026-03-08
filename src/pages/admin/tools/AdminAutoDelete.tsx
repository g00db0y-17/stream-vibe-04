import { useState, useEffect } from "react";
import { Trash2, Save, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminAutoDelete = () => {
  const [enabled, setEnabled] = useState(false);
  const [daysInactive, setDaysInactive] = useState(365);
  const [deleteUnpublished, setDeleteUnpublished] = useState(false);
  const [unpublishedDays, setUnpublishedDays] = useState(30);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("platform_settings").select("value").eq("key", "auto_delete_config").single();
      if (data) {
        try {
          const config = JSON.parse(data.value);
          setEnabled(config.enabled || false);
          setDaysInactive(config.daysInactive || 365);
          setDeleteUnpublished(config.deleteUnpublished || false);
          setUnpublishedDays(config.unpublishedDays || 30);
        } catch {}
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const config = JSON.stringify({ enabled, daysInactive, deleteUnpublished, unpublishedDays });
    const { data } = await supabase.from("platform_settings").select("id").eq("key", "auto_delete_config").single();
    if (data) {
      await supabase.from("platform_settings").update({ value: config }).eq("key", "auto_delete_config");
    } else {
      await supabase.from("platform_settings").insert({ key: "auto_delete_config", value: config });
    }
    toast.success("Auto delete settings saved");
    setSaving(false);
  };

  const Toggle = ({ label, desc, checked, onChange }: any) => (
    <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 p-4">
      <div><p className="text-sm font-medium text-foreground">{label}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
      <button onClick={() => onChange(!checked)} className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-primary" : "bg-muted"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Auto Delete Videos</h1>
      <p className="mt-1 text-sm text-muted-foreground">Set rules for automatic video deletion</p>

      <div className="mt-6 max-w-2xl space-y-4">
        <div className="flex items-center gap-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-3">
          <AlertTriangle className="h-5 w-5 text-yellow-400 shrink-0" />
          <p className="text-sm text-foreground">Caution: Auto-deleted videos cannot be recovered</p>
        </div>

        <Toggle label="Enable Auto Delete" desc="Automatically delete inactive videos" checked={enabled} onChange={setEnabled} />

        {enabled && (
          <div className="space-y-4 rounded-xl border border-border bg-card p-5">
            <div>
              <label className="text-sm font-semibold text-foreground mb-1.5 block">Delete videos inactive for (days)</label>
              <input type="number" value={daysInactive} onChange={e => setDaysInactive(Number(e.target.value))} className="w-32 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground" />
            </div>

            <Toggle label="Delete Unpublished Videos" desc="Auto-delete draft/unpublished videos after set days" checked={deleteUnpublished} onChange={setDeleteUnpublished} />

            {deleteUnpublished && (
              <div>
                <label className="text-sm font-semibold text-foreground mb-1.5 block">Delete unpublished after (days)</label>
                <input type="number" value={unpublishedDays} onChange={e => setUnpublishedDays(Number(e.target.value))} className="w-32 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground" />
              </div>
            )}
          </div>
        )}

        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
};

export default AdminAutoDelete;